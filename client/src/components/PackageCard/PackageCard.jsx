import { Link } from 'react-router-dom'
import { money } from '../../utils/catalogue'
import { useCart } from '../../context/CartContext'
import { whatsappLink } from '../../config/business'
import CatalogueVisual from '../CatalogueVisual/CatalogueVisual'
import './PackageCard.css'

export default function PackageCard({ pack }) {
  const { add, remove, setQuantity, setOpen, items } = useCart()
  const cartItem = items.find(entry => entry.slug === pack.slug)
  const item = { ...pack, type: 'PACKAGE', reference: pack._id || pack.slug, price: pack.sellingPrice }
  const message = `Hello LAB NIVO, I would like to book ${pack.name} for ${money(pack.sellingPrice)}.`
  const bookNow = () => { add(item); setOpen(true) }

  return <article className="package-card">
    <CatalogueVisual type="package" label={`${pack.name || ''} ${pack.description || ''}`} imageUrl={pack.imageUrl} />
    <span className="package-badge">{pack.slug === 'smart-full-body-checkup' ? 'Best Seller' : 'Health package'}</span>
    <Link to={`/packages/${pack.slug}`}><h3>{pack.name}</h3></Link>
    <p className="package-card-subtitle">{pack.parameterCount || `${pack.includedTests?.length || pack.includedTestNames?.length || 0} Parameters`} &bull; Report in {pack.reportTAT || '3-18 Hours'}</p><Link className="package-included-link" to={`/packages/${pack.slug}`}>View included tests &#8594;</Link>
    <div className="package-price-row"><strong>{money(pack.sellingPrice)}</strong><span className="mrp">{money(pack.mrp)}</span><em>{pack.discountPercent}% OFF</em></div>
    <small className="package-preparation">{pack.preparation}</small>
    <div className="package-actions card-actions">
      {cartItem ? <div className="card-cart-controls"><div className="quantity-control"><button type="button" aria-label={`Decrease ${pack.name} quantity`} onClick={() => setQuantity(pack.slug, (cartItem.quantity || 1) - 1)}>&minus;</button><b>{cartItem.quantity || 1}</b><button type="button" aria-label={`Increase ${pack.name} quantity`} onClick={() => add(item)}>+</button></div><button type="button" className="remove-button" onClick={() => remove(pack.slug)}><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg><span>Remove</span></button></div> : <><button type="button" className="card-book-button" onClick={bookNow}>Book Package</button><div className="card-secondary-actions"><button type="button" onClick={() => add(item)}>Add +</button><a href={whatsappLink(message)} target="_blank" rel="noreferrer">WhatsApp</a></div></>}
    </div>
  </article>
}
