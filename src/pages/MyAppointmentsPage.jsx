import { useCallback, useEffect, useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function MyAppointmentsPage() {
  const { token } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const load = useCallback(async () => { setLoading(true); setError(''); try { const data = await api.myAppointments(token); setAppointments(Array.isArray(data) ? data : data?.appointments || data?.data || []) } catch (err) { setError(err.message) } finally { setLoading(false) } }, [token])
  useEffect(() => { load() }, [load])
  const cancel = async appointmentNo => { const item = appointments.find(a => String(a.appointmentNo || a.appointmentNumber || a.id || a._id) === String(appointmentNo)); const id = item?.id || item?._id || appointmentNo; try { await api.cancelAppointment(id, token); setNotice('Appointment cancelled.'); await load() } catch (err) { setError(err.message) } }
  return <main className="page-container"><div className="page-heading"><div><span className="eyebrow">YOUR CARE, IN ONE PLACE</span><h1>My appointments</h1><p className="muted">View and manage your upcoming clinic visits.</p></div><button className="button button-outline" onClick={load}>↻ Refresh</button></div>
    {notice && <div className="alert success">{notice}</div>}{error && <div className="alert error">{error}</div>}{loading ? <div className="loading-state">Loading your appointments…</div> : appointments.length ? <div className="appointment-grid">{appointments.map((a, i) => <AppointmentCard key={a.id || a._id || i} appointmentNo={a.appointmentNo || a.appointmentNumber || a.id || a._id} doctorName={a.doctorName || a.doctor?.name} date={a.date || a.appointmentDate} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee ?? a.consultationFee} onCancel={cancel}/>)}</div> : <div className="empty-state"><div className="empty-icon">▣</div><h2>No appointments yet</h2><p className="muted">When you book an appointment, it will appear here.</p></div>}</main>
}
