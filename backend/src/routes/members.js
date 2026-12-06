import { Router } from 'express'
import { z } from 'zod'
import { badRequest, conflict } from '../lib/errors.js'
import { hashPassword } from '../lib/passwords.js'
import { email, newPassword, phone, requiredText, validate } from '../lib/validate.js'
import { memberView } from '../lib/views.js'
import { Deposit } from '../models/Deposit.js'
import { allow } from '../middleware/auth.js'
import { MealDay } from '../models/MealDay.js'
import { Member } from '../models/Member.js'
import { MAX_MANAGERS, User } from '../models/User.js'
import { createUser } from '../services/accounts.js'
import { ensureLoginMembers } from '../services/members.js'
import { findOwned } from '../services/tenant.js'

const memberSchema = z.object({
  name: requiredText('member name', 100),
  active: z.boolean({ error: 'Please choose a status.' }).default(true),
})

// Name, email and phone are all needed for a new member.
const newMemberSchema = memberSchema.extend({ email, phone })

// Members added before email and phone were required can still be edited without them.
const changedMemberSchema = memberSchema.extend({
  email: z.union([z.literal(''), email]).optional(),
  phone: z.union([z.literal(''), phone]).optional(),
})

const NOT_FOUND = 'Member not found.'

const managerSchema = z.object({ password: newPassword })

/** The login of a member, or null. */
const loginOf = (member) => (member.userId ? User.findById(member.userId) : null)

async function checkLimit(mess) {
  const active = await Member.countDocuments({ messId: mess._id, active: true })
  if (active >= mess.memberLimit) {
    throw conflict(
      `Your mess can have at most ${mess.memberLimit} active members. ` +
        'Set a member to Inactive, or ask the platform owner to raise the limit.',
    )
  }
}

/** Two members of a mess cannot share an email address. */
async function requireNewEmail(mess, email, exceptId = null) {
  if (!email) return
  const filter = { messId: mess._id, email, ...(exceptId && { _id: { $ne: exceptId } }) }
  if (await Member.exists(filter)) {
    throw conflict('A member with this email already exists.')
  }
}

export const membersRouter = Router()

membersRouter.get('/', async (req, res) => {
  const members = await ensureLoginMembers(req.mess)
  const users = await User.find({ _id: { $in: members.map((m) => m.userId).filter(Boolean) } })
  const byId = new Map(users.map((user) => [String(user._id), user]))
  res.json({ items: members.map((m) => memberView(m, byId.get(String(m.userId)))) })
})

// Managers can see the members; only the admin changes them.
membersRouter.post('/', allow('admin'), async (req, res) => {
  const input = validate(newMemberSchema, req.body)
  await requireNewEmail(req.mess, input.email)
  if (input.active) await checkLimit(req.mess)
  const member = await Member.create({ ...input, messId: req.mess._id })
  res.status(201).json(memberView(member))
})

membersRouter.put('/:id', allow('admin'), async (req, res) => {
  const member = await findOwned(Member, req.params.id, req.mess, NOT_FOUND)
  const input = validate(changedMemberSchema, req.body)
  if (input.email === '' && member.email) throw badRequest('Please enter an email address.')
  if (input.phone === '' && member.phone) throw badRequest('Please enter a phone number.')
  if (input.email === undefined) delete input.email
  if (input.phone === undefined) delete input.phone
  const user = await loginOf(member)
  // The email is what this person logs in with.
  if (user && input.email !== undefined && input.email !== member.email) {
    throw conflict('This member logs in with this email, so it cannot be changed here.')
  }
  if (input.email && input.email !== member.email) {
    await requireNewEmail(req.mess, input.email, member._id)
  }
  if (input.active && !member.active) await checkLimit(req.mess)
  member.set(input)
  await member.save()
  if (user && user.name !== member.name) {
    user.name = member.name
    await user.save()
  }
  res.json(memberView(member, user))
})

/** Makes a member a manager, who logs in with their email and this password. */
membersRouter.post('/:id/manager', allow('admin'), async (req, res) => {
  const member = await findOwned(Member, req.params.id, req.mess, NOT_FOUND)
  const { password } = validate(managerSchema, req.body)
  if (member.userId) throw conflict('This member can already log in.')
  if (!member.active) throw badRequest('An inactive member cannot be made a manager.')
  if (!member.email) {
    throw badRequest('Please add an email address to this member first.')
  }
  const managers = await User.countDocuments({ messId: req.mess._id, role: 'manager' })
  if (managers >= MAX_MANAGERS) {
    throw conflict(`A mess can have at most ${MAX_MANAGERS} managers.`)
  }
  const user = await createUser({
    name: member.name,
    email: member.email,
    password,
    role: 'manager',
    messId: req.mess._id,
  })
  member.userId = user._id
  await member.save()
  res.status(201).json(memberView(member, user))
})

/** A new password for a manager. Their current logins end. */
membersRouter.patch('/:id/manager', allow('admin'), async (req, res) => {
  const member = await findOwned(Member, req.params.id, req.mess, NOT_FOUND)
  const { password } = validate(managerSchema, req.body)
  const user = await loginOf(member)
  if (user?.role !== 'manager') throw badRequest('This member is not a manager.')
  user.passwordHash = await hashPassword(password)
  user.tokenVersion += 1
  await user.save()
  res.json(memberView(member, user))
})

/** Takes the manager role away. The person stays a member. */
membersRouter.delete('/:id/manager', allow('admin'), async (req, res) => {
  const member = await findOwned(Member, req.params.id, req.mess, NOT_FOUND)
  const user = await loginOf(member)
  if (user?.role !== 'manager') throw badRequest('This member is not a manager.')
  await user.deleteOne()
  member.userId = null
  await member.save()
  res.json(memberView(member))
})

membersRouter.delete('/:id', allow('admin'), async (req, res) => {
  const member = await findOwned(Member, req.params.id, req.mess, NOT_FOUND)
  const user = await loginOf(member)
  if (user?.role === 'admin') throw conflict('The admin cannot be deleted.')
  const filter = { messId: req.mess._id, memberId: member._id }
  if ((await MealDay.exists(filter)) || (await Deposit.exists(filter))) {
    throw conflict(
      'This member has meals or deposits, so deleting would change old reports. ' +
        'Set the status to Inactive instead.',
    )
  }
  await user?.deleteOne()
  await member.deleteOne()
  res.status(204).end()
})
