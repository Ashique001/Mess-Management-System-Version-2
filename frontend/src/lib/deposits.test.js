import { describe, expect, it } from 'vitest'
import { byMember } from './deposits.js'

describe('byMember', () => {
  it('groups by member and totals each one once', () => {
    const rows = byMember([
      { id: '1', memberId: 'a', amount: 0.1 },
      { id: '2', memberId: 'b', amount: 5 },
      { id: '3', memberId: 'a', amount: 0.2 },
    ])
    expect(rows.map((r) => r.id)).toEqual(['1', '3', '2'])
    expect(rows[0]).toMatchObject({ memberTotal: 0.3, memberCount: 2 })
    expect(rows[1].memberTotal).toBeUndefined()
  })
})
