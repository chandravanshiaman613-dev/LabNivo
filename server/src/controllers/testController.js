import Test from '../models/Test.js'

export async function getTests(request, response, next) {
  try {
    const filter = {}
    if (request.query.category) filter.category = new RegExp(`^${escapeRegex(request.query.category)}$`, 'i')
    filter.status = 'active'
    const highlightOnly = request.query.highlight === 'popular'
    if (highlightOnly) filter.$or = [{ name: /cbc|hba1c|thyroid|vitamin d|liver|kidney/i }]
    if (request.query.search) {
      const search = new RegExp(escapeRegex(request.query.search), 'i')
      filter.$and = [...(filter.$or ? [{ $or: filter.$or }] : []), { $or: [{ name: search }, { category: search }, { shortDescription: search }] }]
      delete filter.$or
    }
    const requestedLimit = Number(request.query.limit)
    const limit = Number.isInteger(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 100) : 0
    const fields = 'name slug category shortDescription sampleType preparation fastingRequired reportTAT imageUrl homeCollection mrp discountPercent sellingPrice status'
    let query = Test.find(filter).select(fields).sort({ category: 1, name: 1 })
    if (limit) query = query.limit(limit)
    let data = await query.lean()
    if (highlightOnly && !data.length) {
      data = await Test.find({ status: 'active' }).select(fields).sort({ category: 1, name: 1 }).limit(limit || 4).lean()
    }
    response.json({ success: true, data })
  } catch (error) { next(error) }
}

export async function getTestBySlug(request, response, next) {
  try {
    const data = await Test.findOne({ slug: request.params.slug, status: 'active' })
      .select('name slug category shortDescription sampleType preparation fastingRequired reportTAT imageUrl homeCollection mrp discountPercent sellingPrice status')
      .lean()
    if (!data) return response.status(404).json({ success: false, message: 'Test not found' })
    response.json({ success: true, data })
  } catch (error) { next(error) }
}

function escapeRegex(value) { return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
