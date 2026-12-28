import { useEffect, useState } from 'react'
import { getBookingById, getBookingsByMobile } from '../../services/bookingService'
import { money } from '../../utils/catalogue'
import './MyOrders.css'
import './MyOrdersFix.css'

const trackingStages = ['Booking Confirmed', 'Sample Collected', 'Lab Processing', 'Digital Report Ready in 3-18 Hours']

function TrackingTimeline({ status }) {
  if (status === 'Booking Cancelled') return <div className="tracking-timeline cancelled"><div className="active"><i>×</i><span>Booking Cancelled<small>This booking has been cancelled.</small></span></div></div>
  const statusIndex = status === 'Booking Confirmed' || status === 'Sample Collection Scheduled' ? 0 : status === 'Sample Collected' ? 1 : status === 'Testing in Progress' ? 2 : status === 'Report Ready' ? 3 : 0
  return <div className="tracking-timeline">{trackingStages.map((stage, index) => <div className={index < statusIndex ? 'done' : index === statusIndex ? 'active' : ''} key={stage}><i>{index <= statusIndex ? '✓' : '○'}</i><span>{index === 0 && status === 'Sample Collection Scheduled' ? 'Booking Confirmed' : stage}<small>{index === statusIndex ? 'Current status' : index < statusIndex ? 'Completed' : 'Pending'}</small></span></div>)}</div>
}

export default function MyOrders() {
  const [lookup, setLookup] = useState('')
  const [trackingMobile, setTrackingMobile] = useState('')
  const [bookings, setBookings] = useState(null)
  const [booking, setBooking] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const updateLookup = value => { setLookup(value.slice(0, 40)); setTrackingMobile(''); setBookings(null); setBooking(null); setError('') }
  useEffect(() => {
    if (!trackingMobile) return undefined
    let active = true
    const refresh = async () => {
      try {
        const updatedBookings = await getBookingsByMobile(trackingMobile)
        if (!active) return
        setBookings(updatedBookings)
        setBooking(current => current ? updatedBookings.find(item => item.bookingId === current.bookingId) || null : null)
      } catch { /* Keep the current tracking result visible until the next poll. */ }
    }
    const timer = window.setInterval(refresh, 12000)
    return () => { active = false; window.clearInterval(timer) }
  }, [trackingMobile])
  async function track(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError(''); setBooking(null)
    try {
      const value = lookup.trim()
      if (/^\d{10}$/.test(value)) {
        setBookings(await getBookingsByMobile(value))
        setTrackingMobile(value)
      } else if (/^[A-Za-z0-9-]{5,40}$/.test(value)) {
        const result = await getBookingById(value.toUpperCase())
        setBookings([result])
        setBooking(result)
        setTrackingMobile('')
      } else {
        throw new Error('Enter a 10-digit mobile number or a valid Booking ID.')
      }
    }
    catch (requestError) { setError(requestError.response?.data?.message || requestError.message || 'Unable to find this booking.'); setBookings(null); setTrackingMobile('') }
    finally { setBusy(false) }
  }
  return <main className="booking-page my-orders-page"><span className="overline">TRACK BOOKING</span><h1>Track Your Booking</h1><p>Enter your Booking ID or registered mobile number to view your bookings.</p><section className="booking-form track-card"><form onSubmit={track}><label>Mobile Number / Booking ID<input required value={lookup} onChange={event => updateLookup(event.target.value)} placeholder="Enter mobile number or Booking ID" autoComplete="off" /></label><button className="button button-primary" disabled={busy || !lookup.trim()}>{busy ? 'Loading…' : 'Track Booking'}</button></form>{error && <p className="form-error">{error}</p>}</section>{bookings && (bookings.length ? <section className="booking-results"><h2>{/^\d{10}$/.test(lookup.trim()) ? 'Select a booking' : 'Booking details'}</h2><div className="booking-list">{bookings.map(item => <button type="button" key={item.bookingId} className="booking-list-item" onClick={() => setBooking(item)}><b>{item.bookingId}</b><span>{item.customer.name}</span><span>{item.items.map(test => test.name).join(', ')}</span><small>{new Date(item.preferredDate).toLocaleDateString('en-IN')} · {money(item.totalAmount)} · {item.status}</small></button>)}</div></section> : <p className="booking-empty">No bookings found for this mobile number.</p>)}{booking && <section className="track-result"><h2>{booking.bookingId}</h2><p><b>Patient:</b> {booking.customer.name}</p><p><b>Tests / Package:</b> {booking.items.map(item => item.name).join(', ')}</p><p><b>Collection:</b> {new Date(booking.preferredDate).toLocaleDateString('en-IN')} · {booking.preferredTimeSlot}</p><p><b>Amount:</b> {money(booking.totalAmount)}</p><p><b>Status:</b> {booking.status}</p><TrackingTimeline status={booking.status} /><div className="tracking-actions">{booking.reportUrl ? <a className="button button-primary" href={booking.reportUrl} target="_blank" rel="noreferrer" download>Download Report (PDF)</a> : <button className="button button-secondary" type="button" disabled>Download Report (PDF)</button>}<a className="button button-secondary" href={`https://wa.me/?text=${encodeURIComponent(`Booking ${booking.bookingId} status: ${booking.status}`)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a></div></section>}</main>
}
