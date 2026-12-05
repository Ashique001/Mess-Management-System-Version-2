import { describe, expect, it } from 'vitest'
import { IDLE_TIMEOUT_MS, recordActivity, sessionExpired, tokenExpiry } from './session.js'

const tokenFor = (payload) => `x.${btoa(JSON.stringify(payload))}.y`

describe('session', () => {
  it('ends after the idle timeout', () => {
    recordActivity(1_000_000)
    expect(sessionExpired('unreadable', 1_000_000 + IDLE_TIMEOUT_MS - 1)).toBe(false)
    expect(sessionExpired('unreadable', 1_000_000 + IDLE_TIMEOUT_MS)).toBe(true)
  })

  it('ends when the token expires, even while active', () => {
    const token = tokenFor({ exp: 2000 })
    expect(tokenExpiry(token)).toBe(2_000_000)
    recordActivity(2_000_000)
    expect(sessionExpired(token, 1_999_999)).toBe(false)
    expect(sessionExpired(token, 2_000_000)).toBe(true)
  })

  it('cannot read a broken token', () => {
    expect(tokenExpiry('nonsense')).toBeNull()
  })
})
