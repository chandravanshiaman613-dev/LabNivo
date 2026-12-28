import { Link } from 'react-router-dom'
import { money } from '../../utils/catalogue'
import { useCart } from '../../context/CartContext'
import { whatsappLink } from '../../config/business'
import CatalogueVisual from '../CatalogueVisual/CatalogueVisual'
import './TestCard.css'

export default function TestCard({ test }) {
  const { add, remove, setQuantity, setOpen, items } = useCart()
  const cartItem = items.find(entry => entry.slug === test.slug)
  const item = { ...test, type: 'TEST', reference: test._id || test.slug, price: test.sellingPrice }
  const message = `Hello LAB NIVO, I would like to book ${test.name} for ${money(test.sellingPrice)}.`
  const bookNow = () => { add(item); setOpen(true) }

  return <article className="test-card">
    <CatalogueVisual label={`${test.category || ''} ${test.name || ''}`} imageUrl={test.imageUrl} />
    <span className="test-category">{test.category || 'Diagnostic test'}</span>
    <Link to={`/tests/${test.slug}`}><h3>{test.name}</h3></Link>
    <p className="test-card-subtitle">Report in {test.reportTAT || '3-18 Hours'}</p>
    <div className="price-row"><strong>{money(test.sellingPrice)}</strong><span className="mrp">{money(test.mrp)}</span><em>{test.discountPercent}% OFF</em></div>
    <small className="test-preparation">{test.preparation}</small>
    <div className="package-actions card-actions">
      {cartItem ? <div className="card-cart-controls"><div className="quantity-control"><button type="button" aria-label={`Decrease ${test.name} quantity`} onClick={() => setQuantity(test.slug, (cartItem.quantity || 1) - 1)}>&minus;</button><b>{cartItem.quantity || 1}</b><button type="button" aria-label={`Increase ${test.name} quantity`} onClick={() => add(item)}>+</button></div><button type="button" className="remove-button" onClick={() => remove(test.slug)}><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg><span>Remove</span></button></div> : <><button type="button" className="card-book-button" onClick={bookNow}>Book Test</button><div className="card-secondary-actions"><button type="button" onClick={() => add(item)}>Add to Cart</button><a href={whatsappLink(message)} target="_blank" rel="noreferrer">WhatsApp</a></div></>}
    </div>
  </article>
}
