// The Express application. Vercel runs this file as a serverless function (it
// uses the default export); src/local.js runs it as a normal server.

import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { getConfig } from './config.js'
import { onConnect } from './db.js'
import { allow, authenticate, requireActiveMess } from './middleware/auth.js'
import { requireDatabase } from './middleware/database.js'
import { errorHandler, notFoundHandler } from './middleware/errors.js'
import { authRouter } from './routes/auth.js'
import { depositsRouter } from './routes/deposits.js'
import { expensesRouter } from './routes/expenses.js'
import { mealsRouter } from './routes/meals.js'
import { membersRouter } from './routes/members.js'
import { messRouter } from './routes/mess.js'
import { platformRouter } from './routes/platform.js'
import { reportsRouter } from './routes/reports.js'
import { teamRouter } from './routes/team.js'
import { ensureSuperAdmin } from './services/accounts.js'

onConnect(ensureSuperAdmin)

const app = express()

// Vercel and most hosts put one proxy in front, which tells us the real IP.
app.set('trust proxy', 1)

app.use(helmet())
app.use(
  cors({
    origin: (origin, callback) => callback(null, getConfig().corsOrigins.includes(origin)),
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  }),
)
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
app.use(express.json({ limit: '100kb' }))

app.get('/', (req, res) => res.json({ name: 'Mess Meal Management API' }))

// Everything under /api needs the database.
app.use('/api', requireDatabase)
app.get('/api/health', async (req, res) => {
  // A real round trip, so a lost connection is reported.
  await mongoose.connection.db.admin().ping()
  res.json({ status: 'ok' })
})
app.use('/api/auth', authRouter)

// A mess's own data: only for that mess's admin and managers.
const messOnly = [authenticate, allow('admin', 'manager'), requireActiveMess]
app.use('/api/members', messOnly, membersRouter)
app.use('/api/deposits', messOnly, depositsRouter)
app.use('/api/expenses', messOnly, expensesRouter)
app.use('/api/meals', messOnly, mealsRouter)
// Members who log in with the shared password may only see the monthly overview.
app.use(
  '/api/reports',
  [authenticate, allow('admin', 'manager', 'member'), requireActiveMess],
  reportsRouter,
)

// Only the mess admin manages managers and mess details.
const messAdminOnly = [...messOnly, allow('admin')]
app.use('/api/team', messAdminOnly, teamRouter)
app.use('/api/mess', messAdminOnly, messRouter)

// The platform owner.
app.use('/api/platform', authenticate, allow('superadmin'), platformRouter)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
