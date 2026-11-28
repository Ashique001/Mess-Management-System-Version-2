// Keeps the login token. localStorage keeps people logged in between visits.
// If the browser blocks storage, the login lasts until the page is closed.

export const TOKEN_KEY = 'mess-meal-token'

let fallback = null

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return fallback
  }
}

/** When a login token stops working, or null if that cannot be read. */
export function tokenExpiry(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload))
    return exp ? new Date(exp * 1000) : null
  } catch {
    return null
  }
}

export function setToken(token) {
  fallback = token
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Storage is blocked: the copy in memory is used.
  }
}
