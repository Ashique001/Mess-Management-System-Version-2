import { describe, expect, it } from 'vitest'
import { monthLabel, monthOptions, monthRange, shiftMonth, wholeMonth } from './month.js'

describe('month', () => {
  it('steps across years', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })

  it('names a month and finds its days', () => {
    expect(monthLabel('2026-11')).toBe('November 2026')
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
  })

  it('recognises a whole month', () => {
    expect(wholeMonth({ from: '2026-11-01', to: '2026-11-30' })).toBe('2026-11')
    expect(wholeMonth({ from: '2026-11-01', to: '2026-11-29' })).toBeNull()
    expect(wholeMonth({ from: '', to: '' })).toBeNull()
  })

  it('offers past months, and any month that is selected', () => {
    expect(monthOptions('2026-12', '2026-12', 2)).toEqual(['2026-12', '2026-11', '2026-10'])
    expect(monthOptions('2027-01', '2026-12', 1)).toEqual(['2027-01', '2026-12', '2026-11'])
  })
})
