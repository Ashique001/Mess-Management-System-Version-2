// When a login ends by itself: after a period without any activity, or when
// the token expires. The server rejects expired tokens on its own; this only
// makes the screen follow at once.

const ACTIVITY_KEY = 'mess-meal-last-activity'
const DEFAULT_IDLE_MINUTES = 30

const idleMinutes = Number(import.meta.env.VITE_IDLE_TIMEOUT_MINUTES) || DEFAULT_IDLE_MINUTES

export const IDLE_TIMEOUT_MS = idleMinutes * 60_000

let fallback = null

/** The last activity, shared by all tabs. Null when none was recorded. */
export function lastActivity() {
  try {
    return Number(localStorage.getItem(ACTIVITY_KEY)) || null
  } catch {
    return fallback
  }
}

export function recordActivity(now = Date.now()) {
  fallback = now
  try {
    localStorage.setItem(ACTIVITY_KEY, String(now))
  } catch {
    // Storage is blocked: the copy in memory is used.
  }
}

/** The moment a token expires, in milliseconds, or null when unreadable. */
export function tokenExpiry(token) {
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    const { exp } = JSON.parse(atob(payload))
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

export function sessionExpired(token, now = Date.now()) {
  const active = lastActivity()
  const expiry = tokenExpiry(token)
  return (
    (active !== null && now - active >= IDLE_TIMEOUT_MS) || (expiry !== null && now >= expiry)
  )
}
