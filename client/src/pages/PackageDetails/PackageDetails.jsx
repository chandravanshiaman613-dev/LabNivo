import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CatalogueVisual from '../../components/CatalogueVisual/CatalogueVisual'
import { useCart } from '../../context/CartContext'
import { whatsappLink } from '../../config/business'
import { getPackageBySlug } from '../../services/packageService'
import { money } from '../../utils/catalogue'
import './PackageDetails.css'
import './PackageDetailsFix.css'

const disclaimer = 'All samples are collected hygienically using single-use sterile kits and processed at certified & trusted partner laboratories. Total parameter counts include all standard sub-parameters reported under CBC, LFT, KFT, Lipid, and Urine profiles. Reports are for diagnostic purposes only and should be reviewed by a qualified doctor.'

export default function PackageDetails() {
  const { slug } = useParams()
  const [pack, setPack] = useState(null)
  const [loadError, setLoadError] = useState('')
  const { add, items } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    getPackageBySlug(slug).then(data => { if (active) { setPack(data); setLoadError(data ? '' : 'This package is not available.') } }).catch(() => { if (active) setLoadError('This package is temporarily unavailable.') })
    return () => { active = false }
  }, [slug])

  const faqs = useMemo(() => pack ? [
    { question: `How should I prepare for ${pack.name}?`, answer: `${pack.preparation} Follow any specific instructions shared for your selected tests.` },
    { question: 'Where are samples processed?', answer: 'Samples are collected hygienically with single-use sterile kits and processed at certified and trusted partner laboratories.' },
    { question: 'When will I receive my report?', answer: `The expected report time is ${pack.reportTAT || '3-18 Hours'}. Timing can vary by test and sample conditions.` }
  ] : [], [pack])

  useEffect(() => {
    if (!pack) return undefined
    const title = `${pack.name} | LAB NIVO Health Package`
    const description = `${pack.description} Book ${pack.name} in Indore or Bhopal for ₹${pack.sellingPrice}. ${pack.reportTAT} reports.`
    document.title = title
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta) }
    meta.content = description
    document.querySelectorAll('[data-package-detail-schema]').forEach(node => node.remove())
    const schema = document.createElement('script')
    schema.type = 'application/ld+json'
    schema.dataset.packageDetailSchema = 'true'
    schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) })
    document.head.appendChild(schema)
    return () => document.querySelectorAll('[data-package-detail-schema]').forEach(node => node.remove())
  }, [pack, faqs])

  if (!pack) return <main className="package-detail-page">{loadError ? <p className="package-detail-error">{loadError} <Link to="/packages">Browse packages</Link></p> : <p>Loading package…</p>}</main>
  const cartItem = items.find(item => item.slug === pack.slug)
  const includedTests = pack.includedTestNames || pack.includedTests?.map(test => test.name) || []
  const discount = pack.discountPercent || Math.round((pack.mrp - pack.sellingPrice) / pack.mrp * 100)
  const item = { ...pack, type: 'PACKAGE', reference: pack._id || pack.slug, price: pack.sellingPrice }
  const addToCart = () => add(item)
  const bookNow = () => { add(item); navigate('/book') }
  const message = `Hello LAB NIVO, I would like to book ${pack.name} for ${money(pack.sellingPrice)}.`

  return <main className="package-detail-page">
    <Link className="package-back-link" to="/packages">← Health packages</Link>
    <section className="package-hero-card"><div className="package-hero-visual"><CatalogueVisual type="package" label={pack.name + ' ' + pack.description} imageUrl={pack.imageUrl}/></div><div className="package-hero-copy"><span className="package-kicker">HEALTH CHECKUP PACKAGE</span>{pack.slug === 'smart-full-body-checkup' && <span className="package-best-seller">Best Seller</span>}<h1>{pack.name}</h1><p>{pack.description}</p><div className="package-detail-price"><strong>{money(pack.sellingPrice)}</strong><del>MRP {money(pack.mrp)}</del><span>{discount}% OFF</span></div><small>{pack.parameterCount} · {pack.reportTAT} report</small></div></section>
    <section className="package-quick-info" aria-label="Package details"><article><span>Sample Type</span><b>{pack.sampleType || 'Blood'}</b></article><article><span>Fasting</span><b>{pack.preparation?.split('(')[0]?.trim() || pack.preparation}</b></article><article><span>Report</span><b>{pack.reportTAT || '3-18 Hours'}</b></article><article><span>Collection</span><b>Free home collection</b></article></section>
    <details className="package-included-card"><summary>Included tests <span>{includedTests.length}</span></summary><div className="package-test-pills">{includedTests.map(test => <span key={test}>{test}</span>)}</div></details>
    <section className="package-pretest-card"><h2>Before your sample collection</h2><ul><li><i>◷</i><span>{pack.preparation}</span></li><li><i>◉</i><span>Sample type: {pack.sampleType || 'Blood'}. Keep any required urine sample instructions from the collection team.</span></li><li><i>✓</i><span>Collection is arranged at your selected serviceable area and time.</span></li></ul></section>
    <section className="package-disclaimer-card"><b>Trust &amp; report information</b><p>{disclaimer}</p></section>
    <section className="package-faq-card"><h2>Frequently asked questions</h2>{faqs.map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>
    <div className="package-detail-actions"><button className="button button-secondary" onClick={addToCart}>{cartItem ? 'Added ✓' : 'Add to Cart'}</button><button className="button button-primary" onClick={bookNow}>Book Now</button><a className="button button-whatsapp" href={whatsappLink(message)} target="_blank" rel="noreferrer" aria-label="Book this package on WhatsApp">WhatsApp</a></div>
    <div className="package-mobile-buybar"><div><b>{money(pack.sellingPrice)}</b><small><del>{money(pack.mrp)}</del> · {discount}% OFF</small></div><button onClick={bookNow}>{cartItem ? 'Book Now' : 'Add to Cart'}</button><a href={whatsappLink(message)} target="_blank" rel="noreferrer" aria-label="WhatsApp booking">☏</a></div>
  </main>
}
