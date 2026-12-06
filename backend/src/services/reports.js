// Reads what the reports need from the database. The maths is in
// lib/calculations.js. Every query is limited to one mess.

import {
  mealRate,
  memberReport,
  monthlyOverview,
  recentActivities,
  toTaka,
} from '../lib/calculations.js'
import { Deposit } from '../models/Deposit.js'
import { Expense } from '../models/Expense.js'
import { MealDay } from '../models/MealDay.js'
import { Member } from '../models/Member.js'
import { inMonth } from '../lib/validate.js'

const period = (messId, from, to) => ({ messId, date: { $gte: from, $lte: to } })

/** Sums the member's own meals and their guests' meals. */
const countMeals = (own, guests) => ({
  $sum: { $add: [{ $cond: [own, 1, 0] }, { $ifNull: [guests, 0] }] },
})

const MEAL_COUNTS = {
  lunch: countMeals('$lunch', '$guestLunch'),
  dinner: countMeals('$dinner', '$guestDinner'),
}

async function listMembers(messId) {
  const members = await Member.find({ messId }).lean()
  return members.map((m) => ({ id: String(m._id), name: m.name, active: m.active }))
}

async function totalPaisa(Model, match) {
  const [result] = await Model.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: '$amountPaisa' } } },
  ])
  return result?.total ?? 0
}

export async function settlementReport(messId, from, to) {
  const $match = period(messId, from, to)
  const [members, meals, deposits, marketPaisa] = await Promise.all([
    listMembers(messId),
    MealDay.aggregate([{ $match }, { $group: { _id: '$memberId', ...MEAL_COUNTS } }]),
    Deposit.aggregate([
      { $match },
      { $group: { _id: '$memberId', total: { $sum: '$amountPaisa' } } },
    ]),
    totalPaisa(Expense, $match),
  ])
  return memberReport({
    members,
    mealCounts: new Map(meals.map((m) => [String(m._id), m])),
    depositTotals: new Map(deposits.map((d) => [String(d._id), d.total])),
    marketPaisa,
  })
}

export async function monthlyReport(messId, from, to) {
  const match = period(messId, from, to)
  const [members, mealDays, marketPaisa] = await Promise.all([
    listMembers(messId),
    MealDay.find(match).lean(),
    totalPaisa(Expense, match),
  ])
  return monthlyOverview({
    members,
    mealDays: mealDays.map((d) => ({ ...d, memberId: String(d.memberId) })),
    marketPaisa,
    from,
    to,
  })
}

/** One member's own month: deposits and meals, with no money figures of the mess. */
export async function memberOverview(messId, memberId, month) {
  const match = { messId, date: inMonth(month) }
  const guestMeals = {
    $sum: { $add: [{ $ifNull: ['$guestLunch', 0] }, { $ifNull: ['$guestDinner', 0] }] },
  }
  const [own, everyone, deposits] = await Promise.all([
    MealDay.aggregate([
      { $match: { ...match, memberId } },
      { $group: { _id: null, ...MEAL_COUNTS, guests: guestMeals } },
    ]),
    MealDay.aggregate([{ $match: match }, { $group: { _id: null, ...MEAL_COUNTS } }]),
    Deposit.find({ ...match, memberId })
      .sort({ date: 1, _id: 1 })
      .lean(),
  ])

  const { lunch = 0, dinner = 0, guests = 0 } = own[0] ?? {}
  const totalMeals = lunch + dinner
  const messMeals = everyone.length ? everyone[0].lunch + everyone[0].dinner : 0
  return {
    month,
    deposit: toTaka(deposits.reduce((sum, d) => sum + d.amountPaisa, 0)),
    deposits: deposits.map((d) => ({
      id: String(d._id),
      date: d.date,
      amount: toTaka(d.amountPaisa),
    })),
    lunch,
    dinner,
    guestMeals: guests,
    ownMeals: totalMeals - guests,
    totalMeals,
    mealShare: messMeals > 0 ? (totalMeals / messMeals) * 100 : 0,
  }
}

const LATEST = 15

/**
 * Totals and the latest activities of one month, or of all time without one.
 * Cash in hand is always all deposits minus all expenses, because money left
 * over from earlier months is still there.
 */
export async function dashboardReport(messId, month) {
  const match = month ? { messId, date: inMonth(month) } : { messId }
  const newest = (Model) => Model.find(match).sort({ date: -1, _id: -1 }).limit(LATEST).lean()
  const normalise = (rows) =>
    rows.map((r) => ({ ...r, id: String(r._id), memberId: String(r.memberId) }))

  const [members, depositPaisa, expensePaisa, meals, deposits, expenses, mealDays, cashPaisa] =
    await Promise.all([
      listMembers(messId),
      totalPaisa(Deposit, match),
      totalPaisa(Expense, match),
      MealDay.aggregate([{ $match: match }, { $group: { _id: null, ...MEAL_COUNTS } }]),
      newest(Deposit),
      newest(Expense),
      newest(MealDay),
      Promise.all([totalPaisa(Deposit, { messId }), totalPaisa(Expense, { messId })]).then(
        ([deposited, spent]) => deposited - spent,
      ),
    ])

  const totalMeals = meals.length ? meals[0].lunch + meals[0].dinner : 0
  return {
    activeMembers: members.filter((m) => m.active).length,
    totalDeposit: toTaka(depositPaisa),
    totalExpense: toTaka(expensePaisa),
    totalMeals,
    rate: mealRate(expensePaisa, totalMeals),
    cashInHand: toTaka(cashPaisa),
    recentActivities: recentActivities(
      {
        deposits: normalise(deposits),
        expenses: normalise(expenses),
        mealDays: normalise(mealDays),
        names: new Map(members.map((m) => [m.id, m.name])),
      },
      LATEST,
    ),
  }
}
