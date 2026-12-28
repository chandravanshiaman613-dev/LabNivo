export function readStorage(key, fallback = '') {
  try { return window.localStorage.getItem(key) ?? fallback } catch { return fallback }
}

export function writeStorage(key, value) {
  try { window.localStorage.setItem(key, value); return true } catch { return false }
}

export function removeStorage(key) {
  try { window.localStorage.removeItem(key); return true } catch { return false }
}

export function readJsonStorage(key, fallback = null) {
  try {
    const value = window.localStorage.getItem(key)
    return value == null ? fallback : JSON.parse(value)
  } catch {
    try { window.localStorage.removeItem(key) } catch { /* Storage may be blocked. */ }
    return fallback
  }
}
