import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
const TIME_SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30']
export default function BookAppointmentPage() {
 const { user } = useAuth(); const [doctors,setDoctors]=useState([]); const [doctorId,setDoctorId]=useState(''); const [date,setDate]=useState(''); const [timeSlot,setTimeSlot]=useState('09:00'); const [visitType,setVisitType]=useState('in-person')
 const [loading,setLoading]=useState(true); const [submitting,setSubmitting]=useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState('')
 const getId=d=>d._id||d.id; const selected=doctors.find(d=>String(getId(d))===String(doctorId))
 const payableFee = selected ? (visitType==='video' ? Math.round(selected.consultationFee*0.8) : selected.consultationFee) : 0
 const now=new Date(); const minDate=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
 useEffect(()=>{let active=true;(async()=>{try{const list=await api.doctors();if(active)setDoctors(list.filter(d=>d.isAvailable!==false))}catch(e){if(active)setError(e.message||'Unable to load doctors.')}finally{if(active)setLoading(false)}})();return()=>{active=false}},[])
 const submit=async e=>{e.preventDefault();setError('');setMessage('');if(!selected||!date){setError('Please complete all appointment fields.');return}if(date<minDate){setError('Please select today or a future date.');return}
 setSubmitting(true);try{const a=await api.bookAppointment({doctorId,date,timeSlot,visitType});setMessage(`Appointment booked successfully! Your appointment number is ${a.appointmentNo}. Payable fee: ₹${a.fee}.`);setDoctorId('');setDate('');setTimeSlot('09:00');setVisitType('in-person')}catch(err){setError(err.message||'Unable to book appointment.')}finally{setSubmitting(false)}}
 return <main className="page-container"><h1>Book an appointment</h1><div className="booking-layout"><form className="panel booking-form" onSubmit={submit}><h2>Appointment details</h2>{error&&<div className="alert error">{error}</div>}{message&&<div className="alert success">{message}</div>}
 <label>Doctor<select value={doctorId} onChange={e=>setDoctorId(e.target.value)} disabled={loading||submitting} required><option value="">{loading?'Loading doctors…':'Select doctor'}</option>{doctors.map(d=><option key={getId(d)} value={getId(d)}>{d.name} — {d.specialization} (₹{d.consultationFee})</option>)}</select></label>
 <label>Appointment date<input type="date" min={minDate} value={date} onChange={e=>setDate(e.target.value)} required disabled={submitting}/></label>
 <label>Time slot<select value={timeSlot} onChange={e=>setTimeSlot(e.target.value)} disabled={submitting}>{TIME_SLOTS.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Visit type<select value={visitType} onChange={e=>setVisitType(e.target.value)} disabled={submitting}><option value="in-person">In-person</option><option value="video">Video consultation</option></select></label>
 <div className="fee-line"><span>Payable fee</span><strong>₹{payableFee}</strong></div>
 <button type="submit" className="button button-primary full" disabled={submitting||loading||!selected}>{submitting?'Booking…':'Book appointment'}</button></form></div></main>
}
