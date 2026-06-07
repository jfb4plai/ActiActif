const STORAGE_KEY = 'ActiActif_session'

/**
 * Saves current session to localStorage.
 * Silent failure if localStorage unavailable (e.g. private browsing on some browsers).
 */
export function saveSession(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // localStorage unavailable — continue without saving
  }
}

/**
 * Loads session from localStorage.
 * Returns null if nothing stored or parse fails.
 */
export function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Clears stored session.
 */
export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // silent
  }
}
