import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TestCard from '../../components/TestCard/TestCard'
import { useCart } from '../../context/CartContext'
import { money } from '../../utils/catalogue'
import CatalogueVisual from '../../components/CatalogueVisual/CatalogueVisual'
import { getCachedTests, getTests } from '../../services/testService'
import CatalogueSkeletons from '../../components/CatalogueSkeletons'
import './Tests.css'
import '../Home/SearchRefresh.css'

const categories = [
  'All',
  'Full Body',
  "Women's Care",
  'Fever Profile',
  'Vitamins',
  'Diabetes'
]

export default function Tests() {
  const { add } = useCart()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const cachedTests = getCachedTests({ status: 'active' })
  const [tests, setTests] = useState(() => cachedTests || [])
  const [loading, setLoading] = useState(() => cachedTests === null)
  const [error, setError] = useState('')

  // SEO for Tests catalogue page
  useEffect(() => {
    const title =
      'Diagnostic Tests in Indore & Bhopal | LAB NIVO'

    const description =
      'Browse diagnostic blood tests and health tests with LAB NIVO. Check test prices, sample type, report time and home sample collection availability in Indore and Bhopal.'

    document.title = title

    // Meta description
    let metaDescription = document.querySelector(
      'meta[name="description"]'
    )

    if (!metaDescription) {
      metaDescription = document.createElement('meta')
      metaDescription.setAttribute(
        'name',
        'description'
      )
      document.head.appendChild(metaDescription)
    }

    metaDescription.setAttribute(
      'content',
      description
    )

    // Robots
    let robots = document.querySelector(
      'meta[name="robots"]'
    )

    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }

    robots.setAttribute(
      'content',
      'index, follow, max-image-preview:large'
    )

    // Canonical
    let canonical = document.querySelector(
      'link[rel="canonical"]'
    )

    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }

    canonical.setAttribute(
      'href',
      'https://labnivo.in/tests'
    )

    // Open Graph
    const setMeta = (property, content) => {
      let element = document.querySelector(
        `meta[property="${property}"]`
      )

      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('property', property)
        document.head.appendChild(element)
      }

      element.setAttribute('content', content)
    }

    setMeta('og:type', 'website')
    setMeta(
      'og:url',
      'https://labnivo.in/tests'
    )
    setMeta(
      'og:title',
      'Diagnostic Tests in Indore & Bhopal | LAB NIVO'
    )
    setMeta(
      'og:description',
      description
    )
    setMeta('og:site_name', 'LAB NIVO')
    setMeta('og:locale', 'en_IN')
    setMeta(
      'og:image',
      'https://labnivo.in/labnivo-logo.png'
    )

    // Twitter / X
    let twitterCard = document.querySelector(
      'meta[name="twitter:card"]'
    )

    if (!twitterCard) {
      twitterCard = document.createElement('meta')
      twitterCard.setAttribute(
        'name',
        'twitter:card'
      )
      document.head.appendChild(twitterCard)
    }

    twitterCard.setAttribute(
      'content',
      'summary_large_image'
    )

    let twitterTitle = document.querySelector(
      'meta[name="twitter:title"]'
    )

    if (!twitterTitle) {
      twitterTitle = document.createElement('meta')
      twitterTitle.setAttribute(
        'name',
        'twitter:title'
      )
      document.head.appendChild(twitterTitle)
    }

    twitterTitle.setAttribute(
      'content',
      'Diagnostic Tests in Indore & Bhopal | LAB NIVO'
    )

    let twitterDescription =
      document.querySelector(
        'meta[name="twitter:description"]'
      )

    if (!twitterDescription) {
      twitterDescription =
        document.createElement('meta')
      twitterDescription.setAttribute(
        'name',
        'twitter:description'
      )
      document.head.appendChild(
        twitterDescription
      )
    }

    twitterDescription.setAttribute(
      'content',
      description
    )

    let twitterImage = document.querySelector(
      'meta[name="twitter:image"]'
    )

    if (!twitterImage) {
      twitterImage = document.createElement('meta')
      twitterImage.setAttribute(
        'name',
        'twitter:image'
      )
      document.head.appendChild(twitterImage)
    }

    twitterImage.setAttribute(
      'content',
      'https://labnivo.in/labnivo-logo.png'
    )

    // Structured data
    const existingSchema = document.getElementById(
      'labnivo-tests-schema'
    )

    if (!existingSchema) {
      const script = document.createElement(
        'script'
      )

      script.id = 'labnivo-tests-schema'
      script.type = 'application/ld+json'

      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Diagnostic Tests in Indore & Bhopal',
        description,
        url: 'https://labnivo.in/tests',
        isPartOf: {
          '@type': 'WebSite',
          name: 'LAB NIVO',
          url: 'https://labnivo.in/'
        }
      })

      document.head.appendChild(script)
    }

    return () => {
      const schema = document.getElementById(
        'labnivo-tests-schema'
      )

      if (schema) {
        schema.remove()
      }
    }
  }, [])

  useEffect(() => {
    setError('')

    getTests({
      ...(search && { search }),
      status: 'active'
    })
      .then(setTests)
      .catch(() =>
        setError(
          'Unable to load tests. Please try again.'
        )
      )
      .finally(() => setLoading(false))
  }, [search])

  const visibleTests = tests.filter(test => {
    const name = test.name.toLowerCase()
    if (!category || category === 'All') return true
    if (category === 'Full Body') return ['fasting-blood-sugar', 'complete-blood-count-cbc', 'esr', 'lipid-profile', 'thyroid-profile-t3-t4-tsh', 'liver-function-test-lft', 'kidney-function-test-kft', 'iron-studies'].includes(test.slug)
    if (category === "Women's Care") return /women|hcg|thyroid|tsh|iron/.test(`${test.category} ${name}`.toLowerCase())
    if (category === 'Fever Profile') return /infection|fever|dengue|malaria|widal|crp/.test(`${test.category} ${name}`.toLowerCase())
    if (category === 'Vitamins') return /vitamin|calcium/.test(`${test.category} ${name}`.toLowerCase())
    return /diabetes|sugar|hba1c|heart|lipid|kidney/.test(`${test.category} ${name}`.toLowerCase())
  })

  return (
    <main className="catalogue-page">
      <span className="overline">
        TEST CATALOGUE
      </span>

      <h1>
        Diagnostic Tests in Indore & Bhopal
      </h1>

      <p>
        Browse diagnostic blood tests, health tests
        and checkup options. Compare prices, sample
        requirements and report time before booking.
      </p>

      <div className="catalogue-search-wrap">
      <div className="search-box">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>

        <input
          value={search}
          onChange={event =>
            setSearch(event.target.value)
          }
          placeholder="Search tests or packages..."
          aria-label="Search diagnostic tests"
        />

        {search && <button className="search-clear" type="button" aria-label="Clear search" onClick={() => setSearch('')}>×</button>}
      </div>

      {search.trim().length >= 2 && <div className="home-search-results" aria-label="Test suggestions">{tests.filter(test => test.name.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 5).map(test => <article className="home-search-result" key={test.slug}><CatalogueVisual label={test.name} imageUrl={test.imageUrl}/><Link to={`/tests/${test.slug}`}><b>{test.name}</b><span>{money(test.sellingPrice)} · {test.reportTAT}</span></Link><button className="button button-primary" type="button" onClick={() => add({ ...test, type: 'TEST', reference: test._id || test.slug, price: test.sellingPrice })}>Add +</button></article>)}</div>}
      </div>

      <div className="chips">
        {categories.map(item => (
          <button
            type="button"
            className={
              category === item ||
              (!category && item === 'All')
                ? 'selected'
                : ''
            }
            key={item}
            onClick={() =>
              setCategory(
                item === 'All'
                  ? ''
                  : item
              )
            }
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <CatalogueSkeletons kind="test" count={6} />
      ) : error ? (
        <p className="catalogue-state error-state">
          {error}
        </p>
      ) : visibleTests.length ? (
        <div className="test-grid">
          {visibleTests.map(test => (
            <TestCard
              key={test.slug}
              test={test}
            />
          ))}
        </div>
      ) : (
        <p className="catalogue-state">
          No tests found.
        </p>
      )}
    </main>
  )
}
