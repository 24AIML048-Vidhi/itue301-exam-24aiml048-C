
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

  // Support both MongoDB _id and normal id
  const getDoctorId = doctor => doctor._id || doctor.id

  const selectedDoctor = doctors.find(
    doctor => String(getDoctorId(doctor)) === String(doctorId)
  )

  // Display backend consultation fee
  const payableFee = selectedDoctor?.consultationFee ?? 0

  // Today's date
  const today = new Date()
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  // Fetch available doctors
  useEffect(() => {
    let active = true

    const loadDoctors = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await api.doctors()

        if (active) {
          const availableDoctors = data.filter(
            doctor => doctor.isAvailable !== false
          )

          setDoctors(availableDoctors)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctors.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDoctors()

    return () => {
      active = false
    }
  }, [])

  // Book appointment
  const submit = async event => {
    event.preventDefault()

    setError('')
    setMessage('')

    if (!user) {
      setError('Please login before booking an appointment.')
      return
    }

    if (!doctorId || !date || !timeSlot || !visitType) {
      setError('Please complete all appointment fields.')
      return
    }

    if (date < minDate) {
      setError('Please select today or a future date.')
      return
    }

    if (!selectedDoctor) {
      setError('Please select an available doctor.')
      return
    }

    setSubmitting(true)

    try {
      const appointment = await api.bookAppointment({
        doctorId,
        date,
        timeSlot,
        visitType
      })

      setMessage(
        `Appointment booked successfully! Your appointment number is ${appointment.appointmentNo}. Consultation fee: ₹${appointment.fee}.`
      )

      setDoctorId('')
      setDate('')
      setTimeSlot('09:00')
      setVisitType('in-person')

    } catch (err) {
      if (err.status === 409) {
        setError(
          'This doctor already has an appointment in the selected time slot. Please choose another time.'
        )
      } else if (err.status === 400) {
        setError(
          err.message || 'Invalid booking details or doctor unavailable.'
        )
      } else {
        setError(err.message || 'Unable to book appointment.')
      }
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

          {error && (
            <div className="alert error">{error}</div>
          )}

          {message && (
            <div className="alert success">{message}</div>
          )}

          <label>
            Doctor

            <select
              value={doctorId}
              onChange={e => setDoctorId(e.target.value)}
              disabled={loading || submitting}
              required
            >
              <option value="">
                {loading
                  ? 'Loading doctors…'
                  : 'Select doctor'}
              </option>

              {doctors.map(doctor => (
                <option
                  key={getDoctorId(doctor)}
                  value={getDoctorId(doctor)}
                >
                  {doctor.name} — {doctor.specialization}
                </option>
              ))}
            </select>
          </label>

          {!loading && doctors.length === 0 && (
            <p className="muted">
              No doctors are currently available.
            </p>
          )}

          <label>
            Appointment date

            <input
              type="date"
              min={minDate}
              value={date}
              onChange={e => setDate(e.target.value)}
              required
              disabled={submitting}
            />
          </label>

          <label>
            Time slot

            <select
              value={timeSlot}
              onChange={e => setTimeSlot(e.target.value)}
              required
              disabled={submitting}
            >
              {TIME_SLOTS.map(time => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </label>

          <label>
            Visit type

            <select
              value={visitType}
              onChange={e => setVisitType(e.target.value)}
              disabled={submitting}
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
            type="submit"
            className="button button-primary full"
            disabled={
              submitting ||
              loading ||
              !doctors.length ||
              !doctorId
            }
          >
            {submitting
              ? 'Booking…'
              : 'Book appointment'}
          </button>
        </form>
      </div>
    </main>
  )
}
