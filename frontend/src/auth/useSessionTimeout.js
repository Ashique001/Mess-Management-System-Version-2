import { useEffect } from 'react'
import { lastActivity, recordActivity, sessionExpired } from '../lib/session.js'
import { getToken } from '../lib/token.js'

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart']
const CHECK_EVERY_MS = 10_000
// Writing on every mouse movement would be wasteful.
const RECORD_EVERY_MS = 5_000

/** While `active`, calls `onExpire` as soon as the session has timed out. */
export function useSessionTimeout(active, onExpire) {
  useEffect(() => {
    if (!active) return undefined
    if (lastActivity() === null) recordActivity()

    const check = () => {
      const token = getToken()
      if (!token || !sessionExpired(token)) return false
      onExpire()
      return true
    }

    const onActivity = () => {
      // After a long sleep the first click must not revive the session.
      if (check()) return
      if (Date.now() - lastActivity() >= RECORD_EVERY_MS) recordActivity()
    }

    check()
    const timer = setInterval(check, CHECK_EVERY_MS)
    const options = { capture: true, passive: true }
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, options))
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity, options))
      document.removeEventListener('visibilitychange', check)
    }
  }, [active, onExpire])
}
