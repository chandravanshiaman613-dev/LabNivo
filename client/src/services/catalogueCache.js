const TTL_MS = 5 * 60 * 1000
const storagePrefix = 'labnivo:catalogue:v1:'
const memory = new Map()
const pending = new Map()

function storageRead(kind) {
  try {
    const raw = window.sessionStorage.getItem(`${storagePrefix}${kind}`)
    if (!raw) return null
    const value = JSON.parse(raw)
    if (!Array.isArray(value.items) || !Number.isFinite(value.savedAt) || Date.now() - value.savedAt >= TTL_MS) {
      window.sessionStorage.removeItem(`${storagePrefix}${kind}`)
      return null
    }
    return value
  } catch {
    try { window.sessionStorage.removeItem(`${storagePrefix}${kind}`) } catch { /* Session storage can be blocked. */ }
    return null
  }
}

function currentEntry(kind) {
  const entry = memory.get(kind)
  if (entry && Date.now() - entry.savedAt < TTL_MS) return entry
  const stored = storageRead(kind)
  if (stored) memory.set(kind, stored)
  else memory.delete(kind)
  return stored
}

export function getCachedCatalogue(kind) {
  return currentEntry(kind)?.items ?? null
}

export async function loadCatalogue(kind, loader) {
  const cached = currentEntry(kind)
  if (cached) return cached.items
  if (pending.has(kind)) return pending.get(kind)

  const request = loader().then(items => {
    const entry = { savedAt: Date.now(), items }
    memory.set(kind, entry)
    try { window.sessionStorage.setItem(`${storagePrefix}${kind}`, JSON.stringify(entry)) } catch { /* In-memory cache remains available. */ }
    return items
  }).finally(() => pending.delete(kind))
  pending.set(kind, request)
  return request
}

export function prefetchCatalogues(loadTests, loadPackages) {
  return Promise.all([loadTests(), loadPackages()])
}
