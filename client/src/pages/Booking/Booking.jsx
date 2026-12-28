import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { createBooking } from '../../services/bookingService'
import { getCustomerCoupons, validateCoupon } from '../../services/couponService'
import { money } from '../../utils/catalogue'
import { lookupPincode, reverseGeocodeLocation } from '../../services/locationService'
import { getSelectedCity, isServiceableCity, serviceabilityMessage } from '../../config/serviceability'
import './Booking.css'
import './BookingFix.css'

const slots = ['7:00 AM - 9:00 AM', '9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '4:00 PM - 6:00 PM']
const istDate = date => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
const slotStartMinutes = slot => { const match = slot.match(/^(\d+):(\d+) (AM|PM)/); if (!match) return 0; let hour = Number(match[1]) % 12; if (match[3] === 'PM') hour += 12; return hour * 60 + Number(match[2]) }
const availableSlots = date => { if (date !== istDate(new Date())) return slots; const now = new Date(); const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now); const mins = Number(parts.find(x=>x.type==='hour').value) * 60 + Number(parts.find(x=>x.type==='minute').value); return slots.filter(slot => slotStartMinutes(slot) > mins) }
const steps = ['Patient details', 'Collection slot & review']
const initial = { name:'', age:'', gender:'', mobile:'', alternateMobile:'', address:'', area:'', city:'', district:'', state:'', pincode:'', landmark:'', preferredDate:'', preferredTimeSlot:'', notes:'' }

function Offer({ offer, onApply, busy }) {
  const value = offer.discountType === 'PERCENTAGE' ? `${offer.discountValue}% OFF` : `${money(offer.discountValue)} OFF`
  return <article className="coupon-offer"><div><b>{offer.code}</b><span>{value} · {offer.customerEligibility === 'NEW_CUSTOMER_ONLY' ? 'New customers only' : 'All customers'}</span>{offer.minimumOrder > 0 && <small>Min. order {money(offer.minimumOrder)}</small>}{offer.maximumDiscount > 0 && <small>Up to {money(offer.maximumDiscount)} discount</small>}</div><button type="button" className="button button-secondary" disabled={busy} onClick={() => onApply(offer.code)}>Apply</button></article>
}

export default function Booking() {
  const { items, updatePerson2, removeReference, subtotal, collectionCharge } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({ ...initial, city: getSelectedCity(), preferredDate: istDate(new Date()) }))
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [couponBusy, setCouponBusy] = useState(false)
  const [offers, setOffers] = useState([])
  const [offersError, setOffersError] = useState('')
  const [fetchingLocation, setFetchingLocation] = useState(false)
  const [locationMessage, setLocationMessage] = useState('')
  const submitLock = useRef(false)
  const dateInputRef = useRef(null)
  const coupleDiscount = 0
  const slotsForDate = availableSlots(form.preferredDate)
  useEffect(() => { if (form.preferredDate === istDate(new Date()) && slotsForDate.length === 0) setForm(current => ({ ...current, preferredDate: istDate(new Date(Date.now() + 86400000)), preferredTimeSlot: '' })); else if (!slotsForDate.includes(form.preferredTimeSlot)) setForm(current => ({ ...current, preferredTimeSlot: slotsForDate[0] || '' })) }, [form.preferredDate, form.preferredTimeSlot, slotsForDate.join('|')])
  const discount = coupon?.discountAmount || 0

  useEffect(() => {
    if (step !== 2) return undefined
    let active = true
    getCustomerCoupons().then(data => { if (active) setOffers(data) }).catch(() => { if (active) setOffersError('Available offers could not be loaded. You can still enter a coupon code.') })
    return () => { active = false }
  }, [step])

  const update = async event => {
    const { name } = event.target
    const value = ['mobile', 'alternateMobile', 'pincode'].includes(name) ? event.target.value.replace(/\D/g, '') : event.target.value
    setForm(current => ({ ...current, [name]: value }))
    if (name === 'pincode' && /^\d{6}$/.test(value)) {
      try { const location = await lookupPincode(value); if (location) setForm(current => ({ ...current, ...location })) } catch { /* Optional lookup. */ }
    }
  }
  const openDatePicker = () => {
    const input = dateInputRef.current
    if (!input) return
    try {
      if (typeof input.showPicker === 'function') {
        input.showPicker()
        return
      }
    } catch { /* Use the native input click for browsers that reject showPicker(). */ }
    input.focus()
    input.click()
  }
  const setBookingStep = nextStep => { setStep(nextStep); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goToReview = () => {
    setError('')
    if (step === 1 && (!form.name || !/^\d{10}$/.test(form.mobile))) return setError('Enter the patient name and a valid 10-digit mobile number.')
    if (step === 1 && !form.city) return setError('Choose your service city.')
    if (step === 1 && !form.address.trim()) return setError('Enter your complete house address or landmark.')
    if (step === 2 && !isServiceableCity(form.city)) return setError(serviceabilityMessage)
    if (step === 2 && !form.preferredDate) return setError('Please select a collection date.')
    if (step === 2 && !form.preferredTimeSlot) return setError('Please select a collection time.')
    if (step === 1 && items.some(item => item.couple && (!item.person2?.name?.trim() || !item.person2?.age || !item.person2?.gender))) return setError('Enter Person 2 name, age and gender.')
    setBookingStep(2)
  }
  function fetchMyLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Location is not supported by this browser. Please enter your address manually.')
      return
    }
    setFetchingLocation(true)
    setLocationMessage('Fetching your location...')
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const location = await reverseGeocodeLocation(position.coords.latitude, position.coords.longitude)
        setForm(current => ({
          ...current,
          address: current.address || location.address,
          city: current.city || location.city,
          district: current.district || location.district,
          state: current.state || location.state,
          pincode: current.pincode || location.pincode,
          landmark: current.landmark || location.landmark
        }))
        setLocationMessage(location.city && !isServiceableCity(location.city) ? serviceabilityMessage : 'Location details added where available. Please review your address.')
      } catch {
        setLocationMessage('Unable to fetch your location. Please enter your address manually.')
      } finally {
        setFetchingLocation(false)
      }
    }, positionError => {
      const denied = positionError.code === positionError.PERMISSION_DENIED
      setLocationMessage(denied ? 'Location permission was denied. Please enter your address manually.' : 'Unable to fetch your location. Please enter your address manually.')
      setFetchingLocation(false)
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 })
  }
  async function applyCoupon(code = couponInput) {
    setError('')
    if (!/^\d{10}$/.test(form.mobile)) return setError('Enter your 10-digit mobile number before applying a coupon.')
    setCouponBusy(true)
    try { const applied = await validateCoupon({ code, mobile: form.mobile, subtotal }); setCoupon(applied); setCouponInput(applied.couponCode) }
    catch (requestError) { setCoupon(null); setError(requestError.response?.data?.message || 'Unable to apply coupon.') }
    finally { setCouponBusy(false) }
  }
  async function confirmBooking() {
    if (submitLock.current || submitting) return
    setError('')
    if (!items.length) return setError('Add at least one test or package before confirming.')
    submitLock.current = true
    setSubmitting(true)
    try {
      const booking = await createBooking({ customer:{ ...form, age:Number(form.age) || undefined, gender:form.gender.toLowerCase() }, items:items.map(item => ({ type:item.type || (item.includedTests ? 'PACKAGE' : 'TEST'), reference:item.reference || item._id, quantity:item.quantity || 1, ...(item.couple ? { person2:item.person2 ? { ...item.person2, gender:String(item.person2.gender || '').toLowerCase() } : item.person2 } : {}) })), preferredDate:form.preferredDate, preferredTimeSlot:form.preferredTimeSlot, notes:form.notes, couponCode:coupon?.couponCode || '', paymentMethod:'PAY_AT_COLLECTION' })
      navigate(`/booking-success/${booking.bookingId}`, { state:{ booking } })
    } catch (requestError) {
      if (requestError.response?.data?.code === 'CATALOG_ITEM_UNAVAILABLE') {
        const staleReference = requestError.response.data.item?.reference
        if (staleReference) removeReference(staleReference)
        setError('A selected item was removed from the catalogue and has been cleared from your cart. Please review your cart and continue.')
      } else if (requestError.code === 'ECONNABORTED') setError('The booking request took too long. Please check your connection and try again.')
      else setError(requestError.response?.data?.message || 'Unable to create booking. Please try again.')
      submitLock.current = false
    }
    finally { setSubmitting(false) }
  }

  if (!items.length) return <main className="booking-page"><span className="overline">BOOKING</span><h1>Your cart is empty</h1><p>Add a test or package to begin your booking.</p><Link className="button button-primary" to="/tests">Browse tests</Link></main>
  const actions = <div className="step-actions">{step > 1 && <button type="button" className="button button-secondary" onClick={() => setBookingStep(1)}>Back</button>}{step < 2 ? <button type="button" className="button button-primary" onClick={goToReview}>Choose Collection Slot</button> : <button type="button" className="button button-primary" onClick={confirmBooking} disabled={submitting}>{submitting ? 'Confirming booking...' : 'Confirm Booking'}</button>}</div>
  return <main className="booking-page"><span className="overline">HOME COLLECTION</span><h1>Book Your Test</h1><div className="booking-steps">{steps.map((label, index) => <button type="button" key={label} className={step === index + 1 ? 'active' : step > index + 1 ? 'done' : ''} onClick={() => index + 1 < step && setBookingStep(index + 1)}><b>{index + 1}</b><span>{label}</span></button>)}</div><div className="booking-layout"><div className="booking-form">
    {step === 1 && <section className="patient-details-section"><h2>Patient Details</h2><p className="person-heading">PERSON 1</p><div className="form-grid patient-details-grid"><label className="wide">Patient Name*<input name="name" value={form.name} onChange={update}/></label><div className="patient-demographics"><label className="patient-age">Age<input name="age" type="number" min="1" max="120" value={form.age} onChange={update}/></label><label className="patient-gender">Gender<select name="gender" value={form.gender} onChange={update}><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></label></div><label>Mobile Number*<input name="mobile" inputMode="numeric" maxLength="10" value={form.mobile} onChange={update}/></label><label>City*<select name="city" value={form.city} onChange={update}><option value="">Select city</option><option>Indore</option><option>Bhopal</option></select></label></div><section><h3>Collection area</h3><div className="form-grid"><label className="wide">Complete House Address / Landmark*<input required name="address" value={form.address} onChange={update} placeholder="House/Flat No., Street, Landmark"/></label><label>Area / locality<input name="area" value={form.area} onChange={update} placeholder="Area or neighbourhood"/></label><label>Pincode <small>(optional)</small><input name="pincode" inputMode="numeric" maxLength="6" value={form.pincode} onChange={update}/></label><details className="alternate-mobile-details"><summary>Add alternate mobile (optional)</summary><label>Alternate Mobile Number<input name="alternateMobile" inputMode="numeric" maxLength="10" value={form.alternateMobile} onChange={update}/></label></details></div></section>{items.filter(item=>item.couple).map(item=><div className="person2-form" key={item.slug}><h3>PERSON 2 · {item.name}</h3><div className="form-grid"><label className="wide">Patient Name*<input value={item.person2?.name||''} onChange={e=>updatePerson2(item.slug,{...item.person2,name:e.target.value})}/></label><label>Age*<input type="number" min="1" max="120" value={item.person2?.age||''} onChange={e=>updatePerson2(item.slug,{...item.person2,age:e.target.value})}/></label><label>Gender*<select value={item.person2?.gender||''} onChange={e=>updatePerson2(item.slug,{...item.person2,gender:e.target.value})}><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></label></div></div>)}</section>}
    {step === 9 && <section><h2>Address Details</h2><div className="location-fetch"><button type="button" className="button button-secondary" disabled={fetchingLocation} onClick={fetchMyLocation}>{fetchingLocation ? 'Fetching your location...' : 'Use My Location'}</button>{locationMessage && <p className={locationMessage === serviceabilityMessage ? 'form-error' : 'location-note'}>{locationMessage}</p>}</div><div className="form-grid"><label className="wide">Address / Street*<input name="address" value={form.address} onChange={update}/></label><label>City*<input name="city" value={form.city} onChange={update}/></label><label>State<input name="state" value={form.state} onChange={update}/></label><label>Pincode*<input name="pincode" inputMode="numeric" maxLength="6" value={form.pincode} onChange={update}/></label><label className="wide">Landmark <small>(optional)</small><input name="landmark" value={form.landmark} onChange={update}/></label></div></section>}
        {step === 2 && <section><Link className="edit-details-link" to="#" onClick={event => { event.preventDefault(); setBookingStep(1) }}>&#8592; Edit Patient Details</Link><h2>Collection Date & Time</h2><h3 className="schedule-step">STEP 1 · Collection Date*</h3><p className="schedule-hint">Choose your sample collection date</p><div className="date-picker-control"><button type="button" className="date-picker-label" onClick={openDatePicker}>📅 {form.preferredDate ? new Date(form.preferredDate + 'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}) : 'Select Date'}</button><input className="date-picker-native" ref={dateInputRef} tabIndex="-1" aria-label="Select collection date" name="preferredDate" type="date" min={istDate(new Date())} value={form.preferredDate} onChange={update}/></div><h3 className="schedule-step">STEP 2 · Choose Collection Time</h3><div className="slot-list">{slots.map(slot => { const passed = !slotsForDate.includes(slot); return <label key={slot} className={`${form.preferredTimeSlot === slot ? 'slot selected' : 'slot'}${passed ? ' slot-passed' : ''}`}><input type="radio" name="preferredTimeSlot" value={slot} checked={form.preferredTimeSlot === slot} disabled={passed} onChange={update}/>{slot.replace(' - ', ' \u2013 ')}{passed && <small className="slot-passed-badge">Slot Passed</small>}</label> })}</div><label className="booking-notes">Notes<textarea name="notes" value={form.notes} onChange={update} maxLength="500"/></label></section>}
    {step === 2 && <section className="review-section"><h2>Review your booking</h2><div className="review-card"><h3>PATIENT DETAILS</h3><div className="review-detail"><b>Name</b><span>{form.name}</span></div><div className="review-detail"><b>Age</b><span>{form.age || 'Not provided'}</span></div><div className="review-detail"><b>Gender</b><span>{form.gender ? form.gender[0].toUpperCase()+form.gender.slice(1).toLowerCase() : 'Not provided'}</span></div><div className="review-detail"><b>Mobile</b><span>{form.mobile}</span></div>{items.filter(item=>item.couple).map(item=><div className="review-detail" key={item.slug+'-person2'}><b>Person 2</b><span>{item.person2?.name} · {item.person2?.age} · {item.person2?.gender}</span></div>)}</div><div className="review-card"><h3>SERVICE AREA</h3><div className="review-detail"><b>Address</b><span>{form.address}</span></div><div className="review-detail"><b>Area / Locality</b><span>{form.area || "Not provided"}</span></div><div className="review-detail"><b>City</b><span>{form.city}</span></div>{form.pincode && <div className="review-detail"><b>Pincode</b><span>{form.pincode}</span></div>}</div><div className="review-card"><h3>COLLECTION SCHEDULE</h3><div className="review-detail"><b>Date</b><span>{new Date(form.preferredDate+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</span></div><div className="review-detail"><b>Time</b><span>{form.preferredTimeSlot}</span></div></div><div className="review-items"><b>Selected Tests / Package</b>{items.map(item => <div key={item.slug || item.reference}><span>{item.name}{item.couple&&<small className="review-person">Person 1: {form.name} · {money(item.price||item.sellingPrice)}<br/>Person 2: {item.person2?.name} · {money(Math.max(0,(item.price||item.sellingPrice)-100))}<br/>Couple Offer: -{money(Math.min(100,item.price||item.sellingPrice))}</small>}</span><strong>{money((item.price||item.sellingPrice)*(item.couple?2:1)-(item.couple?Math.min(100,item.price||item.sellingPrice):0))}</strong></div>)}</div><section className="payment-method"><h3>Payment Method</h3><label className="payment-option selected"><input type="radio" checked readOnly/><span><b>Pay on Sample Collection</b><small>No online payment required.</small></span></label></section></section>}
    {error && <p className="form-error">{error}</p>}{actions}</div>{step === 2 && <aside className="price-summary"><h2>PRICE SUMMARY</h2><div className="applied-offer-tag">Special Offer Price Applied (UP TO 80% OFF)</div><div className="summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>{coupleDiscount>0&&<div className="summary-row"><span>Couple Discount</span><span>-{money(coupleDiscount)}</span></div>}{collectionCharge > 0 ? <div className="summary-row"><span>Home Sample Collection Charge</span><span>{money(collectionCharge)}</span></div> : <div className="free-collection-badge">FREE Home Sample Collection</div>}<div className="summary-total"><span>TOTAL</span><b>{money(Math.max(0, subtotal - coupleDiscount - discount) + collectionCharge)}</b></div></aside>}</div></main>
}
