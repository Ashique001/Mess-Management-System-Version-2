import { Router } from 'express'
import { z } from 'zod'
import { dayCount } from '../lib/dates.js'
import { date, month, monthQuery, validate } from '../lib/validate.js'
import { allow } from '../middleware/auth.js'
import {
  dashboardReport,
  memberOverview,
  monthlyReport,
  settlementReport,
} from '../services/reports.js'

const MAX_DAYS = 366

const periodQuery = z
  .object({ from: date, to: date })
  .refine(({ from, to }) => from <= to, "The 'From' date cannot be greater than the 'To' date.")

// The daily sheet has a row per day, so its period is limited.
const sheetQuery = periodQuery.refine(
  ({ from, to }) => dayCount(from, to) <= MAX_DAYS,
  'Please choose a period of one year or less.',
)

export const reportsRouter = Router()

const staffOnly = allow('admin', 'manager')

reportsRouter.get('/dashboard', staffOnly, async (req, res) => {
  const { month } = validate(monthQuery, req.query)
  res.json(await dashboardReport(req.mess._id, month))
})

reportsRouter.get('/settlement', staffOnly, async (req, res) => {
  const { from, to } = validate(periodQuery, req.query)
  res.json(await settlementReport(req.mess._id, from, to))
})

reportsRouter.get('/monthly', async (req, res) => {
  const { from, to } = validate(sheetQuery, req.query)
  const report = await monthlyReport(req.mess._id, from, to)
  // What the mess spent and its meal rate are not for members.
  if (req.user.role === 'member') {
    delete report.marketCost
    delete report.rate
  }
  res.json(report)
})

/** A member's own deposits and meals for a month. */
reportsRouter.get('/mine', allow('member'), async (req, res) => {
  const input = validate(z.object({ month }), req.query)
  res.json(await memberOverview(req.mess._id, req.user._id, input.month))
})
