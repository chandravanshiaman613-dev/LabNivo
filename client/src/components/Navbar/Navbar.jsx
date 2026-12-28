import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { getSelectedCity, setSelectedCity, SUPPORTED_CITIES } from '../../config/serviceability'
import './Navbar.css'

const whatsappUrl = 'https://wa.me/917987659405'

function LineIcon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    tests: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></>,
    packages: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9"/></>,
    orders: <><path d="M7 3h10v18l-5-3-5 3V3Z"/><path d="M10 8h4M10 12h4"/></>,
    whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6a8.5 8.5 0 1 1 16.3-3.9Z"/><path d="M8.5 8.5c.5 2.8 2.2 4.5 5 5"/></>
  }
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default function Navbar() {
  const { items, setOpen } = useCart()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [city, setCity] = useState(getSelectedCity)
  const close = () => setMenuOpen(false)
  const count = items.reduce((sum, item) => sum + (item.quantity || 1), 0)
  const changeCity = event => {
    const nextCity = event.target.value
    setCity(nextCity)
    setSelectedCity(nextCity)
    window.dispatchEvent(new CustomEvent('labnivo-city-change', { detail: nextCity }))
  }

  return <>
    <div className="site-header-shell">
    <div className="contact-bar">
      <span className="announcement-message">UP TO 80% OFF — Use code <b>NEWLABNIVO</b></span>
      <span className="announcement-phone">Call us: <a href="tel:+917987659405">+91 7987659405</a></span>
      <a className="announcement-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>
    </div>
    <header className={`navbar${menuOpen ? ' menu-open' : ''}`}>
      <div className="navbar-left">
        <Link className="brand" to="/" onClick={close}>
          <span className="brand-mark" aria-hidden="true">N</span>
          <span className="brand-copy"><b>LAB NIVO</b><small>Diagnostics at Your Doorstep</small></span>
        </Link>
        <label className="header-city"><span>City</span><select aria-label="Service city" value={city} onChange={changeCity}>{SUPPORTED_CITIES.map(item => <option key={item}>{item}</option>)}</select></label>
      </div>
      <nav className="desktop-navigation" aria-label="Main navigation">
        <NavLink className="nav-search-link" onClick={close} to="/tests">Search tests</NavLink>
        <NavLink onClick={close} to="/packages">Packages</NavLink>
        <Link onClick={close} to="/how-it-works">How It Works</Link>
        <NavLink onClick={close} to="/upload-prescription">Upload Rx</NavLink>
      </nav>
      <div className="nav-controls">
        <NavLink className="nav-track-link" onClick={close} to="/track-booking">Track booking</NavLink>
        <NavLink className="nav-account-link" onClick={close} to="/my-orders">Account</NavLink>
        <button className="cart-button" aria-label={`Open cart, ${count} items`} onClick={() => { close(); setOpen(true) }}>
          Cart <span className="cart-count">{count}</span>
        </button>
        <button className="menu-button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={menuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'}/></svg>
        </button>
      </div>
    </header>
    </div>
    {menuOpen && <div className="mobile-menu-overlay" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div className="mobile-menu-panel">
        <div className="mobile-menu-heading"><b>LAB NIVO</b><button type="button" aria-label="Close menu" onClick={close}><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
        <nav aria-label="Mobile navigation">
          <Link to="/" onClick={close}>Home</Link>
          <Link to="/tests" onClick={close}>Tests</Link>
          <Link to="/packages" onClick={close}>Packages</Link>
          <Link to="/upload-prescription" onClick={close}>Upload Prescription</Link>
          <Link to="/track-booking" onClick={close}>Track Booking</Link>
          <Link to="/about" onClick={close}>About</Link>
          <Link to="/contact" onClick={close}>Contact</Link>
        </nav>
      </div>
      <button className="mobile-menu-backdrop" type="button" aria-label="Close navigation menu" onClick={close}/>
    </div>}
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" aria-label="Home"><LineIcon name="home"/><span>Home</span></NavLink>
      <NavLink to="/tests" aria-label="Tests"><LineIcon name="tests"/><span>Tests</span></NavLink>
      <NavLink to="/packages" aria-label="Packages"><LineIcon name="packages"/><span>Packages</span></NavLink>
      <NavLink to="/track-booking" aria-label="Orders"><LineIcon name="orders"/><span>Orders</span></NavLink>
      <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="WhatsApp"><LineIcon name="whatsapp"/><span>WhatsApp</span></a>
    </nav>
    <a className={`floating-contact hidden md:flex${pathname === '/' ? ' floating-contact-home' : ''}`} href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Contact LAB NIVO on WhatsApp">
      <LineIcon name="whatsapp"/><span>Call / WhatsApp to Book</span><b>+91 7987659405</b>
    </a>
  </>
}
