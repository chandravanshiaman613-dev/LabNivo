import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TestCard from '../../components/TestCard/TestCard'
import PackageCard from '../../components/PackageCard/PackageCard'
import { getCachedTests, getTests } from '../../services/testService'
import { getCachedPackages, getPackages } from '../../services/packageService'
import { whatsappLink } from '../../config/business'
import {
  getSelectedCity,
  hasSelectedCityPreference,
  setSelectedCity,
  SUPPORTED_CITIES
} from '../../config/serviceability'
import { useCart } from '../../context/CartContext'
import { money } from '../../utils/catalogue'
import CatalogueVisual from '../../components/CatalogueVisual/CatalogueVisual'
import './Home.css'
import './HomeRefresh.css'
import './SearchRefresh.css'
import './HomeRestored.css'

function SearchResult({ item, type }) {
  const { add } = useCart()

  const book = () => {
    add({
      ...item,
      type,
      reference: item._id,
      price: item.sellingPrice
    })

  }

  return (
    <article className="home-search-result">
      <CatalogueVisual label={item.name} type={type === 'PACKAGE' ? 'package' : 'test'} imageUrl={item.imageUrl} />
      <Link
        to={
          type === 'TEST'
            ? `/tests/${item.slug}`
            : `/packages/${item.slug}`
        }
      >
        <b>{item.name}</b>

        <span>
          {money(item.sellingPrice)} · {item.reportTAT || 'Home collection'}
        </span>
      </Link>

      <button
        className="button button-primary"
        onClick={book}
        type="button"
      >
        Add +
      </button>
    </article>
  )
}

export default function Home() {
  const cachedTests = getCachedTests({ status: 'active', limit: 28 })
  const cachedPackages = getCachedPackages({ limit: 9 })
  const [tests, setTests] = useState(() => cachedTests || [])
  const [packages, setPackages] = useState(() => cachedPackages || [])
  const [testsLoading, setTestsLoading] = useState(() => cachedTests === null)
  const [packagesLoading, setPackagesLoading] = useState(() => cachedPackages === null)

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const [city, setCity] = useState(getSelectedCity)

  /*
   * SEO
   */
  useEffect(() => {
    const syncCity = event => setCity(event.detail)
    window.addEventListener('labnivo-city-change', syncCity)
    return () => window.removeEventListener('labnivo-city-change', syncCity)
  }, [])

  useEffect(() => {
    const title =
      `LAB NIVO | Diagnostic Test Booking & Home Sample Collection in ${city || 'Indore'}`

    const description =
      `LAB NIVO helps you discover and book diagnostic tests online with convenient home sample collection in ${city || 'Indore'}.`

    document.title = title

    const setMeta = (attribute, value, content) => {
      let element = document.head.querySelector(
        `meta[${attribute}="${value}"]`
      )

      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('name', value)
        document.head.appendChild(element)
      }

      element.setAttribute('content', content)
    }

    const setLink = (rel, href) => {
      let element = document.head.querySelector(
        `link[rel="${rel}"]`
      )

      if (!element) {
        element = document.createElement('link')
        element.setAttribute('rel', rel)
        document.head.appendChild(element)
      }

      element.setAttribute('href', href)
    }

    setMeta('name', 'description', description)

    setMeta(
      'name',
      'robots',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    )

    setLink('canonical', 'https://labnivo.in/')

    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:url', 'https://labnivo.in/')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:site_name', 'LAB NIVO')
    setMeta('property', 'og:locale', 'en_IN')

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)

    /*
     * Organization structured data.
     */
    const schemaId = 'labnivo-organization-schema'

    let schema = document.getElementById(schemaId)

    if (!schema) {
      schema = document.createElement('script')
      schema.id = schemaId
      schema.type = 'application/ld+json'
      document.head.appendChild(schema)
    }

    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'LAB NIVO',
      url: 'https://labnivo.in/',
      sameAs: [
        'https://www.instagram.com/labnivo.in/'
      ]
    })
    const faqSchema = document.createElement('script')
    faqSchema.id = 'labnivo-faq-schema'
    faqSchema.type = 'application/ld+json'
    faqSchema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
      { '@type': 'Question', name: `Is home sample collection available in ${city || 'Indore'}?`, acceptedAnswer: { '@type': 'Answer', text: `Home sample collection is available in serviceable areas of ${city || 'Indore'}. Confirm your area and preferred time while booking.` } },
      { '@type': 'Question', name: 'How do I prepare for a diagnostic test?', acceptedAnswer: { '@type': 'Answer', text: 'Preparation varies by test. Follow the preparation details listed with the test and consult your healthcare professional if you have questions.' } },
      { '@type': 'Question', name: 'How will I receive my report?', acceptedAnswer: { '@type': 'Answer', text: 'Reports are provided digitally through the available web or WhatsApp delivery process.' } }
    ] })
    document.head.appendChild(faqSchema)

    return () => {
      const existingSchema =
        document.getElementById(schemaId)

      if (existingSchema) {
        existingSchema.remove()
      }
      document.getElementById('labnivo-faq-schema')?.remove()
    }
  }, [city])

  /* Detect the nearest service city only when the visitor has no saved choice. */
  useEffect(() => {
    if (hasSelectedCityPreference() || !navigator.geolocation) return
    const distanceKm = (lat1, lon1, lat2, lon2) => {
      const radians = value => value * Math.PI / 180
      const dLat = radians(lat2 - lat1)
      const dLon = radians(lon2 - lon1)
      const value = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2
      return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
    }
    navigator.geolocation.getCurrentPosition(position => {
      if (hasSelectedCityPreference()) return
      const { latitude, longitude } = position.coords
      const cities = [
        { name: 'Indore', latitude: 22.7196, longitude: 75.8577 },
        { name: 'Bhopal', latitude: 23.2599, longitude: 77.4126 }
      ]
      const nearest = cities.map(item => ({ ...item, distance: distanceKm(latitude, longitude, item.latitude, item.longitude) })).sort((a, b) => a.distance - b.distance)[0]
      if (nearest.distance <= 100) {
        setCity(nearest.name)
        setSelectedCity(nearest.name)
        window.dispatchEvent(new CustomEvent('labnivo-city-change', { detail: nearest.name }))
      }
    }, () => {}, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 })
  }, [])

  /*
   * Load catalogue
   */
  useEffect(() => {
    let active = true
    Promise.all([
      getTests({ status: 'active', limit: 28 }),
      getPackages({ limit: 9 })
    ]).then(([testData, packageData]) => {
      if (active) { setTests(testData); setPackages(packageData) }
    }).catch(() => {
      if (active) { setTests([]); setPackages([]) }
    }).finally(() => {
      if (active) { setTestsLoading(false); setPackagesLoading(false) }
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const query = search.trim()
    if (query.length < 2) {
      setSearchResults(null)
      setSearchLoading(false)
      return undefined
    }
    let active = true
    setSearchLoading(true)
    const timer = window.setTimeout(() => {
      Promise.allSettled([
        getTests({ status: 'active', search: query, limit: 4 }),
        getPackages({ search: query, limit: 3 })
      ]).then(([testResult, packageResult]) => {
        if (!active) return
        const testData = testResult.status === 'fulfilled' ? testResult.value : []
        const packageData = packageResult.status === 'fulfilled' ? packageResult.value : []
        setSearchResults({
          query,
          items: [
            ...testData.map(item => ({ item, type: 'TEST' })),
            ...packageData.map(item => ({ item, type: 'PACKAGE' }))
          ].slice(0, 6)
        })
        setSearchLoading(false)
      })
    }, 220)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search])

  /*
   * Search
   */
  const localMatches = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return []

    const testMatches = tests
      .filter(item =>
        `${item.name} ${item.category} ${item.shortDescription}`
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 4)
      .map(item => ({
        item,
        type: 'TEST'
      }))

    const packageMatches = packages
      .filter(item =>
        `${item.name} ${item.description}`
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 3)
      .map(item => ({
        item,
        type: 'PACKAGE'
      }))

    return [...testMatches, ...packageMatches].slice(0, 6)
  }, [search, tests, packages])
  const matches = searchResults?.query === search.trim() ? searchResults.items : localMatches

  const changeCity = event => {
    const nextCity = event.target.value
    setCity(nextCity)
    setSelectedCity(nextCity)
    window.dispatchEvent(new CustomEvent('labnivo-city-change', { detail: nextCity }))
  }

  return <main className="home-page home-refresh">
    <section className="home-hero">
      <div className="home-hero-copy">
        <span className="home-hero-eyebrow">LAB NIVO</span>
        <label className="home-city-picker"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span>Delivering in</span><select aria-label="Select delivery city" value={city || 'Indore'} onChange={changeCity}>{SUPPORTED_CITIES.map(value => <option key={value}>{value}</option>)}</select></label>
        <h1>Accurate Tests. A Healthier Tomorrow.</h1>
        <p>Book diagnostic tests and health checkup packages online with convenient home sample collection in {city || 'Indore'}.</p>
        <section className="home-sticky-search"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search tests, packages or health concerns..." aria-label="Search tests and packages"/>{search&&<button className="search-clear" type="button" aria-label="Clear search" onClick={()=>setSearch('')}>×</button>}{search.trim().length>1&&<div className="home-search-results" aria-live="polite">{searchLoading&&!matches.length?<p>Searching...</p>:matches.length?matches.map(({item,type})=><SearchResult key={type+item.slug} item={item} type={type}/>):<p>No matching tests or packages. <Link to="/tests">Browse tests</Link></p>}</div>}</section>
        <div className="home-hero-actions"><Link to="/tests" className="button button-primary">Explore Diagnostic Tests <span aria-hidden="true">→</span></Link><Link to="/upload-prescription" className="button button-secondary">Upload Prescription</Link></div>
      </div>
    </section>
    <section className="home-offer-banner"><span>LIMITED TIME OFFER</span><h2>UP TO 80% OFF &#8212; Use code NEWLABNIVO</h2><p>Save more on selected tests and health packages.</p><Link to="/packages">Book Now &rarr;</Link></section>
    <section className="home-trust-strip">{['Certified & Trusted Partner Labs','3–18 Hours Digital Reports','Safe Home Sample Collection','Pay on Sample Collection'].map(label=><article key={label}><i aria-hidden="true">✓</i><span>{label}</span></article>)}</section>
    <section className="concern-section"><header><span>HEALTH CATEGORIES</span><h2>Browse by Health Concern</h2></header><div className="concern-grid">{[
      ['Full Body','/packages','/images/full-body.svg','mint'],
      ['Women / PCOD','/packages/women-wellness-pcod-package','/images/thyroid-women.svg','pink'],
      ['Senior Care','/packages/senior-citizen-full-body-package','/images/senior-citizen.svg','violet'],
      ['Diabetes & Heart','/packages/diabetes-heart-care-package','/images/diabetes-heart.svg','blue'],
      ['Fever & Dengue','/packages/fever-profile','/images/fever-dengue.svg','amber']
    ].map(([label,path,image,tint])=><Link to={path} className={`concern-card concern-${tint}`} key={label}><span className="concern-icon"><img src={image} alt="" loading="lazy"/></span><b>{label}</b></Link>)}</div></section>
    <section className="home-catalog-section"><header><div><span>CURATED FOR YOUR HEALTH</span><h2>All Health Packages</h2></div><Link to="/packages">View all</Link></header>{packagesLoading?<div className="home-skeletons" aria-busy="true"><i/><i/><i/></div>:<div className="home-package-grid">{packages.map(pack=><PackageCard key={pack.slug} pack={pack}/>)}</div>}</section>
    <section className="home-catalog-section"><header><div><span>POPULAR PICKS</span><h2>Popular Diagnostic Tests</h2></div><Link to="/tests">View all</Link></header>{testsLoading?<div className="home-skeletons" aria-busy="true"><i/><i/><i/></div>:<div className="home-test-slider">{tests.map(test=><TestCard key={test.slug} test={test}/>)}</div>}</section>
    <section className="home-testimonials"><header><div><span>PATIENT STORIES</span><h2>What Patients in Indore & Bhopal Say</h2></div><b className="testimonial-rating">4.9 &#9733;</b></header><div className="testimonial-grid">{[
      ['Nidhi','Indore - Smart Full Body Super-2','Booked the Smart Full Body Checkup for my parents. The technician arrived right on time in the morning, took the sample painlessly, and we got the digital report on WhatsApp within 5 hours.'],
      ['Ashish Prajapati','Indore - Complete Full Body Super-3','Very smooth home sample collection experience and much more affordable than big labs. Everything was hygienic and the report was clear and easy to understand.'],
      ['Sumit Ji','Bhopal - Diabetes & Heart Care','No login or complicated steps, just booked on the website and paid when the sample was collected at home. Timely service and polite staff.'],
      ['Pooja Verma','Indore - Women Wellness / PCOD','Great experience with LabNivo. Free home collection saved a hospital visit, and the support team on WhatsApp was very responsive.']
    ].map(([name,meta,quote])=><article className="testimonial-card" key={name}><div className="testimonial-stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div><p>&ldquo;{quote}&rdquo;</p><b>{name}</b><small>{meta}</small></article>)}</div></section>
    <section className="prescription-banner"><div className="prescription-art">Rx</div><div><span>NEED HELP CHOOSING?</span><h2>Have a Doctor's Prescription?</h2><p>Share your prescription or chat with our team.</p></div><div><Link className="button button-primary" to="/upload-prescription">Upload Prescription</Link><a className="button button-secondary" href={whatsappLink('Hello LAB NIVO, I need help with a prescription.')} target="_blank" rel="noreferrer">Chat Now</a></div></section>
  </main>
}
