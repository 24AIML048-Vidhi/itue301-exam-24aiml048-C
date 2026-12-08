
import { useEffect, useMemo, useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import { useAuth } from '../context/AuthContext'

const STATUSES = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled'
]

const VISIT_TYPES = [
  'All',
  'in-person',
  'video'
]

const STORAGE_KEY = 'medislot_appointments'

export default function MyAppointmentsPage() {
  const { user } = useAuth()

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [status, setStatus] = useState('All')
  const [type, setType] = useState('All')

  // Load appointments from localStorage
  useEffect(() => {
    setLoading(true)
    setError('')

    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      )

      const patientAppointments = saved.filter(
        a => String(a.patientId) === String(user?.id)
      )

      setAppointments(patientAppointments)
    } catch {
      setError('Unable to load your appointments.')
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  // Filter appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter(a =>
      (status === 'All' || a.status === status) &&
      (type === 'All' || a.visitType === type)
    )
  }, [appointments, status, type])

  // Cancel appointment
  const handleCancel = id => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      )

      const updated = saved.map(a =>
        String(a.id) === String(id)
          ? { ...a, status: 'cancelled' }
          : a
      )

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      )

      setAppointments(current =>
        current.map(a =>
          String(a.id) === String(id)
            ? { ...a, status: 'cancelled' }
            : a
        )
      )

      setError('')
    } catch {
      setError('Unable to cancel appointment.')
    }
  }

  return (
    <main className="page-container">
      <h1>My appointments</h1>

      <div className="filters-row">
        <label>
          Status
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            {STATUSES.map(s => (
              <option key={s} value={s}>
                {s === 'All' ? 'All statuses' : s}
              </option>
            ))}
          </select>
        </label>

        <label>
          Visit type
          <select
            value={type}
            onChange={e => setType(e.target.value)}
          >
            {VISIT_TYPES.map(t => (
              <option key={t} value={t}>
                {t === 'All' ? 'All visit types' : t}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div className="alert error">{error}</div>
      )}

      {loading ? (
        <div className="loading-state">
          Loading your appointments…
        </div>
      ) : filteredAppointments.length > 0 ? (
        <div className="appointment-grid">
          {filteredAppointments.map(a => (
            <AppointmentCard
              key={a.id}
              appointmentId={a.id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorName}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No appointments found</h2>
          <p className="muted">
            Book an appointment to see it here.
          </p>
        </div>
      )}
    </main>
  )
}
