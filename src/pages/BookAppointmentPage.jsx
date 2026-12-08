
import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
]

export default function BookAppointmentPage() {
  const { user } = useAuth()

  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('09:00')
  const [visitType, setVisitType] = useState('in-person')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const selectedDoctor = doctors.find(
    d => d.id === doctorId
  )

  const payableFee = selectedDoctor
    ? Math.round(
        selectedDoctor.consultationFee *
        (visitType === 'video' ? 0.8 : 1)
      )
    : 0

  useEffect(() => {
    let active = true

    api.doctors()
      .then(data => {
        if (active) setDoctors(data)
      })
      .catch(err => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const submit = async event => {
    event.preventDefault()

    setError('')
    setMessage('')

    if (!doctorId || !date || !timeSlot) {
      setError('Please complete all appointment fields.')
      return
    }

    setSubmitting(true)

    try {
      const appointment = await api.bookAppointment(
        {
          doctorId,
          date,
          timeSlot,
          visitType
        },
        user
      )

      setMessage(
        `Appointment booked successfully! Your appointment number is ${appointment.appointmentNo}.`
      )

      setDoctorId('')
      setDate('')
      setTimeSlot('09:00')
      setVisitType('in-person')

    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-container">
      <h1>Book an appointment</h1>

      <div className="booking-layout">
        <form
          className="panel booking-form"
          onSubmit={submit}
        >
          <h2>Appointment details</h2>

          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}

          <label>
            Doctor
            <select
              value={doctorId}
              onChange={e => setDoctorId(e.target.value)}
              disabled={loading}
            >
              <option value="">
                {loading ? 'Loading doctors…' : 'Select doctor'}
              </option>

              {doctors.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.specialization}
                </option>
              ))}
            </select>
          </label>

          <label>
            Appointment date
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </label>

          <label>
            Time slot
            <select
              value={timeSlot}
              onChange={e => setTimeSlot(e.target.value)}
            >
              {TIME_SLOTS.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>

          <label>
            Visit type
            <select
              value={visitType}
              onChange={e => setVisitType(e.target.value)}
            >
              <option value="in-person">In-person</option>
              <option value="video">Video consultation</option>
            </select>
          </label>

          <div className="fee-line">
            <span>Consultation fee</span>
            <strong>₹{payableFee}</strong>
          </div>

          <button
            className="button button-primary full"
            disabled={submitting || loading || !doctors.length}
          >
            {submitting ? 'Booking…' : 'Book appointment'}
          </button>
        </form>
      </div>
    </main>
  )
}

