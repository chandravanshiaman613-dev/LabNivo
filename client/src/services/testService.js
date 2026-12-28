import api from './api'
import { tests as fallbackTests } from '../data/catalogue'
import { getCachedCatalogue, loadCatalogue } from './catalogueCache'

function filterTests(source, params = {}) {
  let items = source
  if (params.status) items = items.filter(item => item.status === params.status)
  if (params.category) items = items.filter(item => item.category?.toLowerCase() === String(params.category).toLowerCase())
  if (params.search) {
    const query = String(params.search).trim().toLowerCase()
    items = items.filter(item => `${item.name} ${item.category} ${item.shortDescription}`.toLowerCase().includes(query))
  }
  if (params.highlight === 'popular') items = items.slice(0, 4)
  return params.limit ? items.slice(0, Number(params.limit)) : items
}

async function loadAllTests() {
  try {
    const { data } = await api.get('/tests', { params: { limit: 100 } })
    if (!Array.isArray(data.data)) throw new Error('Invalid test catalogue response')
    return data.data
  } catch {
    return fallbackTests.map(item => ({ ...item, _id: item.slug }))
  }
}

export function getCachedTests(params = {}) {
  const items = getCachedCatalogue('tests')
  return items ? filterTests(items, params) : null
}

export async function getTests(params = {}) {
  return filterTests(await loadCatalogue('tests', loadAllTests), params)
}

export async function getTestBySlug(slug) {
  const fallback = fallbackTests.find(item => item.slug === slug)
  try {
    const { data } = await api.get(`/tests/${slug}`)
    if (data.data) return data.data
  } catch (error) {
    if (error.response) return null
  }
  return fallback ? { ...fallback, _id: fallback.slug } : null
}
