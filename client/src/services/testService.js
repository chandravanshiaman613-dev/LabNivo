import api from './api'
import { tests as fallbackTests } from '../data/catalogue'
const inFlightRequests = new Map()
export function getTests(params = {}) {
  const key = JSON.stringify(params)
  if (inFlightRequests.has(key)) return inFlightRequests.get(key)
  const request = api.get('/tests', { params: { ...params, limit: 100 } }).then(({ data }) => { if (!Array.isArray(data.data)) throw new Error('Invalid test catalogue response'); const remote = new Map(data.data.map(item => [item.slug, item])); return filterTests(fallbackTests.map(item => ({ ...remote.get(item.slug), ...item, _id: remote.get(item.slug)?._id || item.slug })), params) }).catch(() => {
    let items = fallbackTests.map(item => ({ ...item, _id: item.slug }))
    if (params.status) items = items.filter(item => item.status === params.status)
    if (params.category) items = items.filter(item => item.category?.toLowerCase() === String(params.category).toLowerCase())
    if (params.search) { const query = String(params.search).toLowerCase(); items = items.filter(item => `${item.name} ${item.category} ${item.shortDescription}`.toLowerCase().includes(query)) }
    if (params.highlight === 'popular') items = items.slice(0, 4)
    return params.limit ? items.slice(0, Number(params.limit)) : items
  }).finally(() => inFlightRequests.delete(key))
  inFlightRequests.set(key, request)
  return request
}
function filterTests(source, params) {
  let items = source
  if (params.status) items = items.filter(item => item.status === params.status)
  if (params.category) items = items.filter(item => item.category?.toLowerCase() === String(params.category).toLowerCase())
  if (params.search) { const query = String(params.search).toLowerCase(); items = items.filter(item => `${item.name} ${item.category} ${item.shortDescription}`.toLowerCase().includes(query)) }
  if (params.highlight === 'popular') items = items.slice(0, 4)
  return params.limit ? items.slice(0, Number(params.limit)) : items
}
export async function getTestBySlug(slug) { const fallback = fallbackTests.find(item => item.slug === slug); try { const { data } = await api.get(`/tests/${slug}`); if (data.data && fallback) return { ...data.data, ...fallback, _id: data.data._id }; if (data.data) return data.data } catch { /* Use the local catalogue when the API cannot answer. */ } return fallback ? { ...fallback, _id: fallback.slug } : null }
