import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { getTests } from '../services/testService'
import { getPackages } from '../services/packageService'
import { useState } from 'react'
import { money } from '../utils/catalogue'

const content = {
  blood: { title: city => `Blood Test at Home in ${city}`, description: city => `Book diagnostic blood tests in ${city} with convenient home sample collection where available. Compare prices, choose a collection slot and receive a digital report.` },
  checkup: { title: city => `Full Body Checkup in ${city}`, description: city => `Explore health checkup packages in ${city}, compare included tests and prices, and request home sample collection where available.` }
}
export default function CityLanding() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const city = pathname.endsWith('bhopal') ? 'Bhopal' : 'Indore'
  const type = pathname.includes('full-body-checkup') ? 'checkup' : 'blood'
  const page = content[type]
  const title = page.title(city)
  const description = page.description(city)
  const [items, setItems] = useState([])
  const { add } = useCart()
  useEffect(() => {
    document.title = `${title} | LAB NIVO`
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.append(meta) }
    meta.content = description
    const schema = document.createElement('script'); schema.type = 'application/ld+json'; schema.dataset.cityFaq = 'true'
    schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: `Is home blood sample collection available in ${city}?`, acceptedAnswer: { '@type': 'Answer', text: `Home sample collection is offered in serviceable areas of ${city}; confirm your area and slot during booking.` } }, { '@type': 'Question', name: 'How will I receive my report?', acceptedAnswer: { '@type': 'Answer', text: 'Reports are shared digitally through the available web or WhatsApp delivery process.' } }, { '@type': 'Question', name: 'How do I book a collection?', acceptedAnswer: { '@type': 'Answer', text: 'Choose a test or package, add your patient and contact details, then select a preferred collection slot.' } }] })
    document.head.append(schema)
    return () => document.querySelectorAll('[data-city-faq="true"]').forEach(node => node.remove())
  }, [city, title, description])
  useEffect(() => { (type === 'blood' ? getTests({ status: 'active', limit: 6 }) : getPackages({ limit: 6 })).then(setItems).catch(() => setItems([])) }, [type])
  return <main className="info-page city-landing"><span className="overline">HOME DIAGNOSTICS · {city.toUpperCase()}</span><h1>{title}</h1><p className="info-lead">{description}</p><section className="info-panel"><h2>Book online in a few simple steps</h2><p>Select your test or checkup, enter patient details and your area, then choose a preferred collection time. Home collection availability is confirmed for the service location.</p><p><b>Free Home Sample Collection</b> · <b>Pay on Sample Collection</b></p><div className="test-grid">{items.slice(0, 6).map(item => <article className="info-panel" key={item.slug}><h3>{item.name}</h3><p>{item.shortDescription || item.description}</p><b>{money(item.sellingPrice)}</b><p><button className="button button-primary" onClick={() => { add({ ...item, type: type === 'blood' ? 'TEST' : 'PACKAGE', reference: item._id || item.slug, price: item.sellingPrice }); navigate('/book') }}>Book</button> <Link to={type === 'blood' ? `/tests/${item.slug}` : `/packages/${item.slug}`}>Details</Link></p></article>)}</div></section><section className="info-panel"><h2>Frequently asked questions</h2><details><summary>Is home sample collection available in {city}?</summary><p>Collection is available in serviceable areas. Enter your area at booking to confirm availability and slots.</p></details><details><summary>When will I receive my diagnostic report?</summary><p>Expected report timing is shown with each test or package. Reports are provided digitally through the available delivery channel.</p></details><details><summary>How do I prepare for a blood test?</summary><p>Preparation varies by test. Follow the instructions shown on the test details page or the guidance from your healthcare professional.</p></details></section></main>
}
