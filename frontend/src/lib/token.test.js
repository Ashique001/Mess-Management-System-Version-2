import { describe, expect, it } from 'vitest'
import { tokenExpiry } from './token.js'

const encode = (data) => btoa(JSON.stringify(data)).replace(/=+$/, '')

describe('tokenExpiry', () => {
  it('reads when a login token ends', () => {
    const token = `${encode({ alg: 'HS256' })}.${encode({ exp: 1_800_000_000 })}.signature`
    expect(tokenExpiry(token)).toEqual(new Date(1_800_000_000_000))
  })

  it('returns null for anything else', () => {
    expect(tokenExpiry(null)).toBeNull()
    expect(tokenExpiry('not-a-token')).toBeNull()
    expect(tokenExpiry(`a.${encode({})}.c`)).toBeNull()
  })
})
