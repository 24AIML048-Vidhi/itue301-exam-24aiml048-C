
import { useEffect, useMemo, useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import { api } from '../services/api'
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

export default function MyAppointmentsPage() {
  const { user } = useAuth()

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [status, setStatus] = useState('All')
  const [type, setType] = useState('All')

  useEffect(() => {
    let active = true

    const loadAppointments = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await api.myAppointments()

        if (active) {
          setAppointments(
            data.filter(a => a.patientId === user?.id)
          )
        }
      } catch {
        if (active) {
          setError(
            'Unable to load your appointments. Please try again.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAppointments()

    return () => {
      active = false
    }
  }, [user])

  const filteredAppointments = useMemo(() => {
    return appointments.filter(a =>
      (status === 'All' || a.status === status) &&
      (type === 'All' || a.visitType === type)
    )
  }, [appointments, status, type])

  const handleCancel = async id => {
    try {
      const updated = await api.cancelAppointment(id)

      setAppointments(current =>
        current.map(a =>
          a.id === id ? updated : a
        )
      )
    } catch (err) {
      setError(err.message)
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

      {error && <div className="alert error">{error}</div>}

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
