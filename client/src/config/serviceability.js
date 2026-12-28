export const SUPPORTED_CITIES = ['Indore', 'Bhopal']
const storageKey = 'labNivoServiceCity'

export const normalizeCity = city => String(city || '').trim().toLowerCase()
export const isServiceableCity = city => SUPPORTED_CITIES.some(item => normalizeCity(item) === normalizeCity(city))
export const getSelectedCity = () => { try { return localStorage.getItem(storageKey) || 'Indore' } catch { return 'Indore' } }
export const hasSelectedCityPreference = () => { try { return Boolean(localStorage.getItem(storageKey)) } catch { return false } }
export const setSelectedCity = city => {
  if (isServiceableCity(city)) { try { localStorage.setItem(storageKey, SUPPORTED_CITIES.find(item => normalizeCity(item) === normalizeCity(city))) } catch { /* Storage may be unavailable. */ } }
}
export const serviceabilityMessage = 'Online home sample collection is currently available only in Indore and Bhopal.'
