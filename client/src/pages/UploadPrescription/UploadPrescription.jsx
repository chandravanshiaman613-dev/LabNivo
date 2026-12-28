import { useState } from 'react'
import api from '../../services/api'
import { whatsappLink } from '../../config/business'
import './UploadPrescription.css'

const initial = { patientName: '', mobile: '', city: '', age: '', gender: '', address: '', notes: '' }
export default function UploadPrescription() {
  const [form, setForm] = useState(initial)
  const [file, setFile] = useState(null)
  const [lead, setLead] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.name === 'mobile' ? event.target.value.replace(/\D/g, '') : event.target.value }))
  async function submit(event) {
    event.preventDefault(); setUploading(true); setError('')
    try { const payload = new FormData(); Object.entries(form).forEach(([key, value]) => payload.append(key, value)); if (file) payload.append('prescription', file); const { data } = await api.post('/prescriptions', payload, { timeout: 45000 }); setLead(data.data.leadId) }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to submit your request. Please try again.') }
    finally { setUploading(false) }
  }
  if (lead) return <main className="upload-page"><div className="upload-card"><span className="overline">REQUEST RECEIVED</span><h1>Thank you</h1><p><b>Request ID: {lead}</b></p><p>Our team will contact you to help with your booking.</p></div></main>
  const message = `Hello LAB NIVO, please call me about booking tests. Patient: ${form.patientName}; Mobile: ${form.mobile}; City: ${form.city}.`
  return <main className="upload-page"><span className="overline">PRESCRIPTION BOOKING</span><h1>Request a booking callback</h1><p>Patient name, mobile number and city are required. You can attach a prescription or add an address if you have them.</p><form onSubmit={submit} className="upload-card"><div className="upload-grid"><label>Patient Name*<input required name="patientName" value={form.patientName} onChange={update}/></label><label>Mobile Number*<input required name="mobile" inputMode="numeric" maxLength="10" pattern="[0-9]{10}" value={form.mobile} onChange={update}/></label><label>City*<select required name="city" value={form.city} onChange={update}><option value="">Select city</option><option>Indore</option><option>Bhopal</option></select></label><label>Gender<select name="gender" value={form.gender} onChange={update}><option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></label><label>Age (optional)<input name="age" type="number" min="1" max="120" value={form.age} onChange={update}/></label><label className="wide">Street address (optional)<input name="address" value={form.address} onChange={update}/></label><label className="wide">Prescription file (optional)<input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={event => setFile(event.target.files?.[0] || null)}/><small>JPG, PNG or PDF · Maximum 5 MB</small></label><label className="wide">Notes (optional)<textarea name="notes" value={form.notes} onChange={update} maxLength="500"/></label></div>{error && <p className="form-error">{error}</p>}<button disabled={uploading} className="button button-primary">{uploading ? 'Submitting...' : 'Request a Callback'}</button><a className="button button-secondary" href={whatsappLink(message)} target="_blank" rel="noreferrer">Continue on WhatsApp</a></form></main>
}
