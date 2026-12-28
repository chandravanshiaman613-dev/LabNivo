import api from './api'
import { packages as fallbackPackages } from '../data/catalogue'
const inFlightRequests = new Map()
export function getPackages(params = {}) {
  const key = JSON.stringify(params)
  if (inFlightRequests.has(key)) return inFlightRequests.get(key)
  const request = api.get('/packages', { params: { ...params, limit: 100 } }).then(({ data }) => { if (!Array.isArray(data.data)) throw new Error('Invalid package catalogue response'); const remote = new Map(data.data.map(item => [item.slug, item])); return filterPackages(fallbackPackages.map(item => ({ ...remote.get(item.slug), ...item, _id: remote.get(item.slug)?._id || item.slug })), params) }).catch(() => {
    let items = fallbackPackages.map(item => ({ ...item, _id: item._id || item.slug, includedTests: item.includedTests || (item.includedTestNames || []).map(name => ({ name })) }))
    if (params.search) { const query = String(params.search).toLowerCase(); items = items.filter(item => `${item.name} ${item.description} ${item.includedTests.map(test => test.name).join(' ')}`.toLowerCase().includes(query)) }
    return params.limit ? items.slice(0, Number(params.limit)) : items
  }).finally(() => inFlightRequests.delete(key))
  inFlightRequests.set(key, request)
  return request
}
function filterPackages(source, params) {
  let items = source
  if (params.search) { const query = String(params.search).toLowerCase(); items = items.filter(item => `${item.name} ${item.description} ${item.includedTestNames.join(' ')}`.toLowerCase().includes(query)) }
  return params.limit ? items.slice(0, Number(params.limit)) : items
}
export async function getPackageBySlug(slug) { const fallback = fallbackPackages.find(item => item.slug === slug); try { const { data } = await api.get(`/packages/${slug}`); if (data.data && fallback) return { ...data.data, ...fallback, _id: data.data._id }; if (data.data) return data.data } catch { /* Use the local catalogue when the API cannot answer. */ } return fallback ? { ...fallback, _id: fallback.slug } : null }
