import Test from '../models/Test.js'
import Package from '../models/Package.js'

const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function searchCatalogue(request, response, next) {
  try {
    const query = String(request.query.q || request.query.search || '').trim()
    if (!query) return response.json({ success: true, data: { tests: [], packages: [] } })
    const expression = new RegExp(escapeRegex(query), 'i')
    const [tests, packages] = await Promise.all([
      Test.find({ status: 'active', $or: [{ name: expression }, { category: expression }, { shortDescription: expression }] })
        .select('name slug category shortDescription sampleType preparation reportTAT mrp discountPercent sellingPrice imageUrl status')
        .sort({ category: 1, name: 1 }).limit(30).lean(),
      Package.find({ status: 'active', $or: [{ name: expression }, { description: expression }, { includedTestNames: expression }] })
        .select('name slug description includedTestNames parameterCount sampleType preparation reportTAT mrp discountPercent sellingPrice imageUrl featured displayOrder status')
        .sort({ featured: -1, displayOrder: 1, name: 1 }).limit(30).lean()
    ])
    response.json({ success: true, data: { tests, packages } })
  } catch (error) { next(error) }
}
