
import { useEffect, useState } from 'react'
import { api } from '../services/api'

const STATUS_FLOW = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed'
]

export default function DoctorPanel() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('All')

  // Fetch appointments
  const loadAppointments = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await api.allAppointments()

      setAppointments(
        Array.isArray(data) ? data : data.appointments || []
      )
    } catch (err) {
      setError(
        err.message || 'Unable to load appointments.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAppointments()
  }, [])

  // Update appointment status
  const handleStatusUpdate = async appointment => {
    const currentIndex = STATUS_FLOW.indexOf(
      appointment.status
    )

    if (
      currentIndex === -1 ||
      currentIndex >= STATUS_FLOW.length - 1
    ) {
      return
    }

    const nextStatus = STATUS_FLOW[currentIndex + 1]

    setUpdatingId(appointment._id || appointment.id)
    setError('')
    setMessage('')

    try {
      await api.updateAppointmentStatus(
        appointment._id || appointment.id,
        nextStatus
      )

      setAppointments(current =>
        current.map(item =>
          String(item._id || item.id) ===
          String(appointment._id || appointment.id)
            ? { ...item, status: nextStatus }
            : item
        )
      )

      setMessage(
        `Appointment status updated to ${nextStatus}.`
      )
    } catch (err) {
      setError(
        err.message || 'Unable to update appointment status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // Filter appointments
  const filteredAppointments = appointments.filter(
    appointment =>
      filter === 'All' || appointment.status === filter
  )

  const getNextStatus = status => {
    const index = STATUS_FLOW.indexOf(status)

    return index >= 0 && index < STATUS_FLOW.length - 1
      ? STATUS_FLOW[index + 1]
      : null
  }

  return (
    <main className="page-container">
      <h1>Doctor Panel</h1>

      <section className="panel">
        <h2>Appointment Status Updates</h2>

        {error && (
          <div className="alert error">{error}</div>
        )}

        {message && (
          <div className="alert success">{message}</div>
        )}

        <div className="filters-row">
          <label>
            Filter by status

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="All">All appointments</option>

              {STATUS_FLOW.map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}

              <option value="cancelled">cancelled</option>
            </select>
          </label>

          <button
            type="button"
            className="button button-primary"
            onClick={loadAppointments}
            disabled={loading}
          >
            {loading ? 'Loading…' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            Loading appointments…
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty-state">
            <h3>No appointments found</h3>
            <p className="muted">
              Appointments will appear here when patients book.
            </p>
          </div>
        ) : (
          <div className="appointment-grid">
            {filteredAppointments.map(appointment => {
              const id = appointment._id || appointment.id

              const patient =
                appointment.patientId &&
                typeof appointment.patientId === 'object'
                  ? appointment.patientId
                  : {}

              const doctor =
                appointment.doctorId &&
                typeof appointment.doctorId === 'object'
                  ? appointment.doctorId
                  : {}

              const nextStatus = getNextStatus(
                appointment.status
              )

              return (
                <article
                  className="panel"
                  key={id}
                >
                  <h3>
                    {appointment.appointmentNo || 'Appointment'}
                  </h3>

                  <p>
                    <strong>Patient:</strong>{' '}
                    {patient.name ||
                      appointment.patientName ||
                      'Patient'}
                  </p>

                  <p>
                    <strong>Doctor:</strong>{' '}
                    {doctor.name ||
                      appointment.doctorName ||
                      'Doctor'}
                  </p>

                  <p>
                    <strong>Specialization:</strong>{' '}
                    {doctor.specialization || 'N/A'}
                  </p>

                  <p>
                    <strong>Date:</strong>{' '}
                    {appointment.date
                      ? new Date(appointment.date).toLocaleDateString()
                      : 'N/A'}
                  </p>

                  <p>
                    <strong>Time:</strong>{' '}
                    {appointment.timeSlot}
                  </p>

                  <p>
                    <strong>Visit type:</strong>{' '}
                    {appointment.visitType}
                  </p>

                  <p>
                    <strong>Fee:</strong>{' '}
                    ₹{appointment.fee ?? 0}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    <span className="status-badge">
                      {appointment.status}
                    </span>
                  </p>

                  {nextStatus ? (
                    <button
                      type="button"
                      className="button button-primary full"
                      disabled={updatingId === id}
                      onClick={() =>
                        handleStatusUpdate(appointment)
                      }
                    >
                      {updatingId === id
                        ? 'Updating…'
                        : `Move to ${nextStatus}`}
                    </button>
                  ) : (
                    <p className="muted">
                      {appointment.status === 'completed'
                        ? 'Appointment completed.'
                        : 'No further status updates available.'}
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}


