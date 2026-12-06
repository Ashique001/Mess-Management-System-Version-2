import { Router } from 'express'
import { z } from 'zod'
import { hashPassword } from '../lib/passwords.js'
import { newPassword, optionalText, requiredText, validate } from '../lib/validate.js'
import { messView } from '../lib/views.js'

const settingsSchema = z.object({
  name: requiredText('the mess name', 100),
  address: optionalText('address', 200),
  phone: optionalText('phone number', 20),
})

export const messRouter = Router()

/** The admin changes the details of the mess. */
messRouter.put('/', async (req, res) => {
  req.mess.set(validate(settingsSchema, req.body))
  await req.mess.save()
  res.json(messView(req.mess))
})

/** Sets, or changes, the password shared with the members. Their logins end. */
messRouter.put('/member-password', async (req, res) => {
  const { password } = validate(z.object({ password: newPassword }), req.body)
  req.mess.memberPasswordHash = await hashPassword(password)
  req.mess.memberPasswordSet = true
  req.mess.memberTokenVersion += 1
  await req.mess.save()
  res.json(messView(req.mess))
})

/** Stops members logging in until a new shared password is set. */
messRouter.delete('/member-password', async (req, res) => {
  req.mess.memberPasswordHash = ''
  req.mess.memberPasswordSet = false
  req.mess.memberTokenVersion += 1
  await req.mess.save()
  res.json(messView(req.mess))
})
