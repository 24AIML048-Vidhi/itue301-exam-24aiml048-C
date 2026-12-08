import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function DoctorPanel() {
  const { token, user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => { setLoading(true); setError(''); try { const data = await api.doctorAppointments(token); setAppointments(Array.isArray(data) ? data : data?.appointments || data?.data || []) } catch (err) { setError(err.message) } finally { setLoading(false) } }, [token])
  useEffect(() => { load() }, [load])
  return <main className="page-container"><div className="page-heading"><div><span className="eyebrow">DOCTOR WORKSPACE</span><h1>Good day, Dr. {user?.name || ''}</h1><p className="muted">Your assigned patient appointments.</p></div><button className="button button-outline" onClick={load}>↻ Refresh</button></div>
    <div className="stats-row"><div className="stat-card"><span className="muted">Total appointments</span><strong>{appointments.length}</strong></div><div className="stat-card"><span className="muted">Booked</span><strong>{appointments.filter(a => a.status === 'booked').length}</strong></div><div className="stat-card"><span className="muted">Completed</span><strong>{appointments.filter(a => a.status === 'completed').length}</strong></div></div>
    <section className="panel"><h2>Assigned appointments</h2>{error && <div className="alert error">{error}</div>}{loading ? <div className="loading-state">Loading assigned appointments…</div> : appointments.length ? <div className="table-wrap"><table><thead><tr><th>Appointment</th><th>Patient</th><th>Date</th><th>Time</th><th>Visit</th><th>Status</th></tr></thead><tbody>{appointments.map((a,i) => <tr key={a.id || a._id || i}><td>#{a.appointmentNo || a.appointmentNumber || a.id || a._id}</td><td>{a.patientName || a.patient?.name || '—'}</td><td>{a.date || a.appointmentDate || '—'}</td><td>{a.timeSlot || '—'}</td><td>{a.visitType || '—'}</td><td><span className={`status-pill ${a.status === 'completed' ? 'green' : a.status === 'booked' ? 'blue' : 'grey'}`}>{a.status || '—'}</span></td></tr>)}</tbody></table></div> : <div className="empty-state compact"><h3>No assigned appointments</h3><p className="muted">Appointments assigned to you will appear here.</p></div>}</section></main>
}
