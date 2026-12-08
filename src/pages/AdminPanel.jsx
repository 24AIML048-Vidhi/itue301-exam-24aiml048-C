import { useEffect, useState } from 'react'
import { api } from '../services/api'

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0)
const date = value => value ? new Date(value).toLocaleDateString('en-GB') : '—'

export default function AdminPanel() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setData(await api.adminDashboard()) } catch (e) { setError(e.message || 'Unable to load the admin dashboard.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const stats = data?.stats
  return <main className="page-container admin-page">
    <div className="page-heading"><div><div className="eyebrow">CLINIC OPERATIONS</div><h1>Admin overview</h1><p className="muted">Monitor patients, doctors and appointment activity across MediSlot.</p></div><button className="button button-outline" onClick={load} disabled={loading}>↻ Refresh data</button></div>
    {error && <div className="alert error">{error}</div>}
    {loading ? <div className="loading-state">Loading clinic overview…</div> : data && <>
      <section className="admin-stats">
        <article className="admin-stat"><span className="admin-stat-icon teal-bg">♙</span><small>Total users</small><strong>{stats.totalUsers}</strong><em>{stats.patients} patients · {stats.doctors} doctors</em></article>
        <article className="admin-stat"><span className="admin-stat-icon blue-bg">▣</span><small>Appointments</small><strong>{stats.totalAppointments}</strong><em>All-time bookings</em></article>
        <article className="admin-stat"><span className="admin-stat-icon orange-bg">◷</span><small>Awaiting visits</small><strong>{stats.bookedAppointments}</strong><em>Currently booked</em></article>
        <article className="admin-stat"><span className="admin-stat-icon green-bg">✓</span><small>Completed visits</small><strong>{stats.completedAppointments}</strong><em>{stats.cancelledAppointments} cancelled</em></article>
      </section>
      <section className="admin-section panel"><div className="section-title"><div><h2>Appointment activity</h2><p className="muted">Latest 12 appointments across the clinic</p></div><span className="section-count">{data.appointments.length} records</span></div>
        {data.appointments.length ? <div className="table-wrap"><table><thead><tr><th>Appointment</th><th>Patient</th><th>Doctor</th><th>Date & time</th><th>Visit</th><th>Fee</th><th>Status</th></tr></thead><tbody>{data.appointments.map(a=><tr key={a._id}><td><strong>{a.appointmentNo}</strong></td><td>{a.patientId?.name || '—'}</td><td>{a.doctorId?.name || '—'}</td><td>{date(a.date)} · {a.timeSlot}</td><td>{a.visitType}</td><td>{money(a.fee)}</td><td><span className={`status-pill ${a.status==='completed'?'green':a.status==='booked'?'blue':a.status==='checked-in'?'teal':a.status==='in-consultation'?'orange':'grey'}`}>{a.status}</span></td></tr>)}</tbody></table></div> : <div className="empty-state">No appointments have been recorded yet.</div>}
      </section>
      <div className="admin-columns">
        <section className="panel"><div className="section-title"><div><h2>Doctor directory</h2><p className="muted">Availability and consultation fees</p></div></div>{data.doctors.map(d=><div className="doctor-row" key={d._id}><div className="doctor-avatar">{d.name.split(' ').filter(Boolean).slice(-2).map(x=>x[0]).join('')}</div><div className="doctor-info"><strong>{d.name}</strong><small>{d.specialization}</small></div><div className="doctor-meta"><strong>{money(d.consultationFee)}</strong><span className={`availability ${d.isAvailable?'available':'unavailable'}`}>{d.isAvailable?'Available':'Unavailable'}</span></div></div>)}</section>
        <section className="panel"><div className="section-title"><div><h2>Recently joined</h2><p className="muted">Latest registered accounts</p></div></div>{data.recentUsers.map(u=><div className="user-row" key={u._id}><div className="user-avatar">{u.name?.[0]?.toUpperCase() || 'U'}</div><div className="user-info"><strong>{u.name}</strong><small>{u.email}</small></div><span className={`role-tag ${u.role}`}>{u.role}</span></div>)}</section>
      </div>
    </>}
  </main>
}
