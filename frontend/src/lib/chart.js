// The maths and month names of the growth charts.

const STEPS = [1, 2, 5, 10]

/** A round axis for whole-number counts: a few equal steps from 0 up to `max`. */
export function countAxis(max) {
  const highest = Math.max(max, 4)
  const rough = highest / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = STEPS.find((s) => s * power >= rough) * power
  const top = Math.ceil(highest / step) * step
  return { top, ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step) }
}

const monthDate = (month) => {
  const [year, number] = month.split('-').map(Number)
  return new Date(year, number - 1, 1)
}

/** 2026-06 -> Jun */
export const shortMonth = (month) =>
  monthDate(month).toLocaleDateString('en-US', { month: 'short' })

/** 2026-06 -> June 2026 */
export const longMonth = (month) =>
  monthDate(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
