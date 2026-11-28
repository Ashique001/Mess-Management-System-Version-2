import { describe, expect, it } from 'vitest'
import { growthSeries, monthOf, monthsEndingAt } from '../src/lib/months.js'

describe('monthOf', () => {
  it('uses Bangladesh time', () => {
    // 20:00 UTC on 31 May is already 1 June in Dhaka (UTC+6).
    expect(monthOf(new Date('2026-05-31T20:00:00Z'))).toBe('2026-06')
    expect(monthOf(new Date('2026-05-31T17:00:00Z'))).toBe('2026-05')
  })
})

describe('monthsEndingAt', () => {
  it('goes back across a new year', () => {
    expect(monthsEndingAt('2026-02', 4)).toEqual(['2025-11', '2025-12', '2026-01', '2026-02'])
  })
})

describe('growthSeries', () => {
  it('adds up, including earlier months, and fills empty ones', () => {
    const counts = new Map([
      ['2025-01', 2],
      ['2026-02', 3],
    ])
    expect(growthSeries(counts, ['2026-01', '2026-02', '2026-03'])).toEqual([
      { month: '2026-01', added: 0, total: 2 },
      { month: '2026-02', added: 3, total: 5 },
      { month: '2026-03', added: 0, total: 5 },
    ])
  })
})
