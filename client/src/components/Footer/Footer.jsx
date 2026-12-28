import { Link } from 'react-router-dom'
import './Footer.css'

const links = [
  ['Home', '/'], ['Tests', '/tests'], ['Packages', '/packages'],
  ['Track Booking', '/track-booking'], ['Upload Rx', '/upload-prescription'],
  ['About', '/about'], ['Contact', '/contact']
]

export default function Footer() {
  return <footer className="compact-footer">
    <nav className="compact-footer-links" aria-label="Footer links">{links.map(([label, path]) => <Link to={path} key={path}>{label}</Link>)}</nav>
    <nav className="compact-footer-legal" aria-label="Legal links"><Link to="/privacy-policy">Privacy Policy</Link><span>|</span><Link to="/terms-and-conditions">Terms &amp; Conditions</Link><span>|</span><Link to="/refund-policy">Refund Policy</Link></nav>
    <p>Service Cities: Indore &amp; Bhopal <span>|</span> Call / WhatsApp: <a href="tel:+917987659405">+91 7987659405</a> · <a href="https://wa.me/917987659405" target="_blank" rel="noreferrer">WhatsApp</a></p>
  </footer>
}
