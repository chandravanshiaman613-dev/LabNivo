import dotenv from 'dotenv'
import { connectDB, disconnectDB } from '../config/db.js'
import Test from '../models/Test.js'
import Package from '../models/Package.js'
import { tests, packages } from '../../../client/src/data/catalogue.js'

dotenv.config()

// Deliberately destructive one-time catalogue replacement. The client catalog
// is the finalized source of truth; package references are linked by test slug.
async function syncCatalogue() {
  if (process.env.CONFIRM_CATALOGUE_REPLACE !== 'yes') {
    throw new Error('Set CONFIRM_CATALOGUE_REPLACE=yes to replace all Test and Package records.')
  }
  if (tests.length !== 28 || packages.length !== 9) {
    throw new Error(`Catalog count check failed: expected 28 tests and 9 packages, found ${tests.length} and ${packages.length}.`)
  }

  await connectDB()
  await Package.deleteMany({})
  await Test.deleteMany({})

  const testDocs = tests.map(test => ({
    ...test,
    reportTAT: '3-18 Hours'
  }))
  const insertedTests = await Test.insertMany(testDocs)
  const testsByName = new Map(insertedTests.map(test => [test.name.toLowerCase(), test._id]))

  const insertedPackages = await Package.insertMany(packages.map(pack => {
    const includedTests = (pack.includedTestNames || [])
      .map(name => testsByName.get(name.toLowerCase()))
      .filter(Boolean)
    return {
      name: pack.name,
      slug: pack.slug,
      description: pack.description,
      includedTests,
      includedTestNames: pack.includedTestNames || [],
      parameterCount: pack.parameterCount,
      sampleType: pack.sampleType,
      mrp: pack.mrp,
      discountPercent: pack.discountPercent,
      sellingPrice: pack.sellingPrice,
      preparation: pack.preparation,
      reportTAT: pack.reportTAT || '3-18 Hours',
      imageUrl: pack.imageUrl,
      featured: pack.featured,
      displayOrder: pack.displayOrder,
      status: 'active'
    }
  }))
  console.log(`Replaced catalogue with ${insertedTests.length} tests and ${insertedPackages.length} packages.`)
}

try {
  await syncCatalogue()
} catch (error) {
  console.error(`Catalogue sync failed: ${error.message}`)
  process.exitCode = 1
} finally {
  if (process.env.MONGO_URI) await disconnectDB().catch(() => {})
}
