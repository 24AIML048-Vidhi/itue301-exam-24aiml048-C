import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
const STATUSES = ['All','booked','checked-in','in-consultation','completed','cancelled']
const TYPES = ['All','in-person','video']
export default function MyAppointmentsPage() {
 const { logout } = useAuth(); const navigate = useNavigate()
 const [appointments,setAppointments] = useState([]); const [loading,setLoading] = useState(true); const [error,setError] = useState('')
 const [status,setStatus] = useState('All'); const [type,setType] = useState('All')
 useEffect(() => { let active = true
  ;(async () => { setLoading(true); setError(''); try { const data = await api.myAppointments(); if(active) setAppointments(Array.isArray(data)?data:[]) }
  catch(err) { if(err.status === 401) { logout(); navigate('/',{replace:true}) } else if(active) setError('Unable to load your appointments. Please try again.') }
  finally { if(active) setLoading(false) } })()
  return () => { active = false }
 },[logout,navigate])
 const filtered = useMemo(() => appointments.filter(a => (status==='All'||a.status===status) && (type==='All'||a.visitType===type)),[appointments,status,type])
 const cancel = async (appointmentNo) => { const target = appointments.find(a => a.appointmentNo === appointmentNo); if (!target) return; const id = target._id; try { const updated = await api.cancelAppointment(id); setAppointments(items => items.map(a => String(a._id)===String(id) ? {...a,...updated} : a)); setError('') } catch(err) { if(err.status===401){logout();navigate('/',{replace:true})} else setError(err.message || 'Unable to cancel appointment.') } }
 return <main className="page-container"><h1>My appointments</h1><div className="filters-row"><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>Visit type<select value={type} onChange={e=>setType(e.target.value)}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label></div>
 {error && <div className="alert error">{error}</div>}{loading ? <div className="loading-state">Loading your appointments…</div> : filtered.length ? <div className="appointment-grid">{filtered.map(a=><AppointmentCard key={a._id} appointmentId={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name || a.doctorName} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancel}/>)}</div> : <div className="empty-state"><h2>No appointments found</h2><p className="muted">Book an appointment to see it here.</p></div>}</main>
}
