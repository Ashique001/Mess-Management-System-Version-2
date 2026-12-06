// What the API sends out. Listing the fields keeps private ones from leaking.

import { toTaka } from './calculations.js'

export const userView = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  active: user.active,
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
})

export const messView = (mess) =>
  mess && {
    id: String(mess._id),
    name: mess.name,
    address: mess.address,
    phone: mess.phone,
    status: mess.status,
    memberLimit: mess.memberLimit,
    createdAt: mess.createdAt,
  }

export const sessionView = (user, mess) => ({ user: userView(user), mess: messView(mess) })

/** `user` is the member's login, if they have one: gives `login` admin or manager. */
export const memberView = (member, user = null) => ({
  id: String(member._id),
  name: member.name,
  email: member.email,
  phone: member.phone,
  active: member.active,
  login: user?.role ?? null,
})

export const depositView = (deposit, member) => ({
  id: String(deposit._id),
  memberId: member ? String(member._id) : '',
  memberName: member?.name ?? 'Unknown',
  date: deposit.date,
  amount: toTaka(deposit.amountPaisa),
})

export const expenseView = (expense) => ({
  id: String(expense._id),
  date: expense.date,
  amount: toTaka(expense.amountPaisa),
  description: expense.description,
})

export const pageView = (items, { page, limit, total }) => ({
  items,
  page,
  total,
  pages: Math.max(1, Math.ceil(total / limit)),
})
