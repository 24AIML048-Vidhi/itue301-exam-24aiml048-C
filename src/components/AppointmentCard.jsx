
const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey'
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(
    `${String(value).slice(0, 10)}T00:00:00`
  )

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return `${String(date.getDate()).padStart(2, '0')}/${String(
    date.getMonth() + 1
  ).padStart(2, '0')}/${date.getFullYear()}`
}

export default function AppointmentCard({
  appointmentId,
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const normalizedStatus = String(
    status || 'booked'
  ).toLowerCase()

  return (
    <article className="appointment-card">

      <div className="appointment-top">

        <div>
          <span className="muted small">
            APPOINTMENT NO.
          </span>

          <h3>#{appointmentNo}</h3>
        </div>

        <span
          className={`status-pill ${
            statusColors[normalizedStatus] || 'grey'
          }`}
        >
          {normalizedStatus.replaceAll('-', ' ')}
        </span>

      </div>

      <div className="appointment-details">

        <div>
          <span className="muted small">
            Doctor
          </span>

          <strong>
            {doctorName || '—'}
          </strong>
        </div>

        <div>
          <span className="muted small">
            Date
          </span>

          <strong>
            {formatDate(date)}
          </strong>
        </div>

        <div>
          <span className="muted small">
            Time slot
          </span>

          <strong>
            {timeSlot || '—'}
          </strong>
        </div>

        <div>
          <span className="muted small">
            Visit type
          </span>

          <strong>
            {visitType || '—'}
          </strong>
        </div>

      </div>

      <div className="appointment-bottom">

        <strong className="fee">
          ₹{Number(fee || 0).toLocaleString('en-IN')}
        </strong>

        {normalizedStatus === 'booked' && (
          <button
            className="button button-danger button-small"
            onClick={() => onCancel?.(appointmentId)}
          >
            Cancel
          </button>
        )}

      </div>

    </article>
  )
}

