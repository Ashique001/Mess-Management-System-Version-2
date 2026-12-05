// Months are kept as 'YYYY-MM' strings in local time, like the dates.

import { monthEndIso, monthStartIso, todayIso } from './format.js'

export const FIRST_MONTH = '2000-01'
export const LAST_MONTH = '2100-12'

export const currentMonth = () => todayIso().slice(0, 7)

const toDate = (month) => {
  const [year, number] = month.split('-').map(Number)
  return new Date(year, number - 1, 1)
}

export function shiftMonth(month, by) {
  const date = toDate(month)
  date.setMonth(date.getMonth() + by)
  return monthStartIso(date).slice(0, 7)
}

/** 2026-11 -> November 2026 */
export const monthLabel = (month) =>
  toDate(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

/** The first and last day of a month. */
export const monthRange = (month) => ({
  from: monthStartIso(toDate(month)),
  to: monthEndIso(toDate(month)),
})

/** The month a period covers exactly, or null for any other period. */
export function wholeMonth({ from, to }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return null
  const month = from.slice(0, 7)
  const range = monthRange(month)
  return range.from === from && range.to === to ? month : null
}

/** The choices of a month selector, newest first. */
export function monthOptions(selected, now = currentMonth(), history = 36) {
  let first = shiftMonth(now, -history)
  let last = now
  if (selected && selected < first) first = selected
  if (selected && selected > last) last = selected
  const months = []
  for (let month = last; month >= first; month = shiftMonth(month, -1)) months.push(month)
  return months
}
