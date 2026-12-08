import { useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const TIME_SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30']
export default function BookAppointmentPage() {
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('09:00')
  const [visitType, setVisitType] = useState('in-person')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const selectedDoctor = doctors.find(d => String(d.id || d._id) === String(doctorId))
  const payableFee = selectedDoctor ? Math.round(Number(selectedDoctor.consultationFee || 0) * (visitType === 'video' ? 0.8 : 1)) : 0

  useEffect(() => { let active = true; api.doctors(token).then(data => { if (!active) return; const list = Array.isArray(data) ? data : data?.doctors || data?.data || []; setDoctors(list.filter(d => d.isAvailable)); }).catch(err => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [token])
  const submit = async e => { e.preventDefault(); setError(''); setMessage(''); if (!doctorId || !date || !timeSlot) return setError('Please complete all appointment fields.'); setSubmitting(true); try { await api.bookAppointment({ doctorId, date, timeSlot, visitType }, token); setMessage('Appointment booked successfully.'); setDoctorId(''); setDate(''); setTimeSlot('09:00'); setVisitType('in-person') } catch (err) { setError(err.message) } finally { setSubmitting(false) } }
  return <main className="page-container"><div className="page-heading"><div><span className="eyebrow">PATIENT SERVICES</span><h1>Book an appointment</h1><p className="muted">Choose a specialist and a convenient time for your visit.</p></div></div>
    <div className="booking-layout"><form className="panel booking-form" onSubmit={submit}><h2>Appointment details</h2>{error && <div className="alert error">{error}</div>}{message && <div className="alert success">{message}</div>}
      <label>Doctor<select value={doctorId} onChange={e => setDoctorId(e.target.value)} disabled={loading}><option value="">{loading ? 'Loading doctors…' : 'Select a doctor'}</option>{doctors.map(d => <option key={d.id || d._id} value={d.id || d._id}>{d.name} — {d.specialization}</option>)}</select></label>
      {!loading && doctors.length === 0 && <p className="muted small">No available doctors were returned by the API.</p>}
      <label>Appointment date<input type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={e => setDate(e.target.value)}/></label>
      <label>Time slot<select value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>{TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}</select></label>
      <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value)}><option value="in-person">In-person</option><option value="video">Video consultation</option></select></label>
      <button className="button button-primary full" disabled={submitting || loading || !doctors.length}>{submitting ? 'Booking…' : 'Book appointment'}</button>
    </form><aside className="panel fee-panel"><span className="eyebrow">PAYMENT SUMMARY</span><h2>Consultation fee</h2><p className="muted">Your payable amount updates automatically when you change the doctor or visit type.</p><div className="fee-line"><span>Doctor fee</span><strong>₹{Number(selectedDoctor?.consultationFee || 0).toLocaleString('en-IN')}</strong></div><div className="fee-line"><span>Visit type</span><strong>{visitType === 'video' ? 'Video · 80%' : 'In-person · 100%'}</strong></div><div className="payable"><span>Payable fee</span><strong>₹{payableFee.toLocaleString('en-IN')}</strong></div><div className="secure-note">✚ Secure appointment request</div></aside></div></main>
}
