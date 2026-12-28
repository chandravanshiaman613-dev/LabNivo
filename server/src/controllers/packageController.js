import Package from '../models/Package.js'
import Test from '../models/Test.js'
const populatedTests = 'name slug category shortDescription sampleType preparation fastingRequired reportTAT mrp discountPercent sellingPrice status'

export async function getPackages(request, response, next) {
  try {
    const filter = { status: 'active' }
    if (request.query.search) {
      const search = new RegExp(escapeRegex(request.query.search), 'i')
      const matchingTests = await Test.find({ status: 'active', name: search }).distinct('_id')
      filter.$or = [{ name: search }, { description: search }, { includedTests: { $in: matchingTests } }]
    }
    const requestedLimit = Number(request.query.limit)
    const limit = Number.isInteger(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 100) : 0
    let query = Package.find(filter)
      .select('name slug description includedTests includedTestNames parameterCount sampleType mrp discountPercent sellingPrice imageUrl featured displayOrder reportTAT preparation')
      .populate('includedTests', 'name')
      .sort({ featured: -1, displayOrder: 1, name: 1 })
    if (limit) query = query.limit(limit)
    const data = await query.lean()
    response.json({ success: true, data })
  } catch (error) { next(error) }
}
export async function getPackageBySlug(request, response, next) {
  try { const data = await Package.findOne({ slug: request.params.slug, status: 'active' }).select('name slug description includedTests includedTestNames parameterCount sampleType mrp discountPercent sellingPrice imageUrl featured displayOrder reportTAT preparation').populate('includedTests', populatedTests).lean(); if (!data) return response.status(404).json({ success: false, message: 'Package not found' }); response.json({ success: true, data }) } catch (error) { next(error) }
}

function escapeRegex(value) { return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
