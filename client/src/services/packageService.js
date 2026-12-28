import api from './api'
import { packages as fallbackPackages } from '../data/catalogue'
import { getCachedCatalogue, loadCatalogue } from './catalogueCache'

function filterPackages(source, params = {}) {
  let items = source
  if (params.search) {
    const query = String(params.search).trim().toLowerCase()
    items = items.filter(item => `${item.name} ${item.description} ${(item.includedTestNames || []).join(' ')} ${(item.includedTests || []).map(test => test.name).join(' ')}`.toLowerCase().includes(query))
  }
  return params.limit ? items.slice(0, Number(params.limit)) : items
}

async function loadAllPackages() {
  try {
    const { data } = await api.get('/packages', { params: { limit: 100 } })
    if (!Array.isArray(data.data)) throw new Error('Invalid package catalogue response')
    return data.data
  } catch {
    return fallbackPackages.map(item => ({ ...item, _id: item._id || item.slug, includedTests: item.includedTests || (item.includedTestNames || []).map(name => ({ name })) }))
  }
}

export function getCachedPackages(params = {}) {
  const items = getCachedCatalogue('packages')
  return items ? filterPackages(items, params) : null
}

export async function getPackages(params = {}) {
  return filterPackages(await loadCatalogue('packages', loadAllPackages), params)
}

export async function getPackageBySlug(slug) {
  const fallback = fallbackPackages.find(item => item.slug === slug)
  try {
    const { data } = await api.get(`/packages/${slug}`)
    if (data.data) return data.data
  } catch (error) {
    if (error.response) return null
  }
  return fallback ? { ...fallback, _id: fallback.slug } : null
}
