import { describe, expect, it } from 'vitest'
import { countAxis, longMonth, shortMonth } from './chart.js'

describe('countAxis', () => {
  it('keeps whole numbers for small counts', () => {
    expect(countAxis(0)).toEqual({ top: 4, ticks: [0, 1, 2, 3, 4] })
    expect(countAxis(3).ticks).toEqual([0, 1, 2, 3, 4])
  })

  it('uses round steps that reach the largest value', () => {
    expect(countAxis(7).ticks).toEqual([0, 2, 4, 6, 8])
    expect(countAxis(100).ticks).toEqual([0, 50, 100])
    expect(countAxis(1234).ticks).toEqual([0, 500, 1000, 1500])
  })
})

describe('month names', () => {
  it('reads a month string', () => {
    expect(shortMonth('2026-01')).toBe('Jan')
    expect(longMonth('2026-12')).toBe('December 2026')
  })
})
