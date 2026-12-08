
const APPOINTMENTS_KEY = 'medislot_appointments'
const DOCTORS_KEY = 'medislot_doctors'

// Set true to use MongoDB backend.
// Set false for frontend-only localStorage demo.
const USE_BACKEND = true

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const doctors = [
  {
    id: 'D001',
    name: 'Dr. Rahul Sharma',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true
  },
  {
    id: 'D002',
    name: 'Dr. Priya Patel',
    specialization: 'Dermatologist',
    consultationFee: 600,
    isAvailable: true
  },
  {
    id: 'D003',
    name: 'Dr. Amit Shah',
    specialization: 'Neurologist',
    consultationFee: 1000,
    isAvailable: true
  },
  {
    id: 'D004',
    name: 'Dr. Neha Mehta',
    specialization: 'Pediatrician',
    consultationFee: 500,
    isAvailable: false
  }
]

// ---------------- LOCAL STORAGE HELPERS ----------------

function getAppointments() {
  try {
    return JSON.parse(
      localStorage.getItem(APPOINTMENTS_KEY) || '[]'
    )
  } catch {
    return []
  }
}

function saveAppointments(appointments) {
  localStorage.setItem(
    APPOINTMENTS_KEY,
    JSON.stringify(appointments)
  )
}

function getDoctors() {
  try {
    return JSON.parse(
      localStorage.getItem(DOCTORS_KEY) || 'null'
    ) || doctors
  } catch {
    return doctors
  }
}

// ---------------- BACKEND REQUEST HELPER ----------------

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token')

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...options.headers
      }
    }
  )

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(
      data.message ||
      data.error ||
      'Something went wrong.'
    )

    error.status = response.status
    error.details = data.errors || null

    throw error
  }

  return data
}

// ---------------- API METHODS ----------------

export const api = {

  // GET DOCTORS
  async doctors() {
    if (USE_BACKEND) {
      return request('/api/v1/doctors')
    }

    return getDoctors()
  },

  // GET MY APPOINTMENTS
  async myAppointments() {
    if (USE_BACKEND) {
      return request('/api/v1/appointments/my')
    }

    return getAppointments()
  },

  // GET ALL APPOINTMENTS (DOCTOR PANEL)
  async allAppointments() {
    if (USE_BACKEND) {
      return request('/api/v1/appointments')
    }

    return getAppointments()
  },

  // BOOK APPOINTMENT
  async bookAppointment(payload, user) {
    if (USE_BACKEND) {
      return request('/api/v1/appointments', {
        method: 'POST',
        body: JSON.stringify(payload)
      })
    }

    const appointments = getAppointments()
    const availableDoctors = getDoctors()

    const doctor = availableDoctors.find(
      d => String(d.id) === String(payload.doctorId)
    )

    if (!doctor) {
      throw new Error('Please select a valid doctor.')
    }

    if (!doctor.isAvailable) {
      throw new Error('This doctor is currently unavailable.')
    }

    const slotTaken = appointments.some(a =>
      String(a.doctorId) === String(payload.doctorId) &&
      a.date === payload.date &&
      a.timeSlot === payload.timeSlot &&
      a.status !== 'cancelled'
    )

    if (slotTaken) {
      const error = new Error(
        'This time slot is already booked. Please select another slot.'
      )
      error.status = 409
      throw error
    }

    const fee = payload.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee

    const appointment = {
      id: Date.now().toString(),
      appointmentNo: `MS${Date.now()}${Math.floor(Math.random() * 1000)}`,
      patientId: user?.id || 'guest',
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      date: payload.date,
      timeSlot: payload.timeSlot,
      visitType: payload.visitType || 'in-person',
      status: 'booked',
      fee
    }

    appointments.push(appointment)
    saveAppointments(appointments)

    return appointment
  },

  // CANCEL APPOINTMENT
  async cancelAppointment(id) {
    if (USE_BACKEND) {
      return request(
        `/api/v1/appointments/${id}/cancel`,
        { method: 'PATCH' }
      )
    }

    const appointments = getAppointments()

    let updatedAppointment = null

    const updated = appointments.map(a => {
      if (String(a.id) === String(id)) {
        if (a.status !== 'booked') {
          throw new Error(
            'Only booked appointments can be cancelled.'
          )
        }

        updatedAppointment = {
          ...a,
          status: 'cancelled'
        }

        return updatedAppointment
      }

      return a
    })

    if (!updatedAppointment) {
      throw new Error('Appointment not found.')
    }

    saveAppointments(updated)

    return updatedAppointment
  },

  // UPDATE APPOINTMENT STATUS
  async updateAppointmentStatus(id, newStatus) {
    const statusFlow = [
      'booked',
      'checked-in',
      'in-consultation',
      'completed'
    ]

    if (!statusFlow.includes(newStatus)) {
      throw new Error('Invalid appointment status.')
    }

    if (USE_BACKEND) {
      return request(
        `/api/v1/appointments/${id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: newStatus
          })
        }
      )
    }

    const appointments = getAppointments()

    let updatedAppointment = null

    const updated = appointments.map(a => {
      if (String(a.id) === String(id)) {
        const currentIndex = statusFlow.indexOf(a.status)
        const nextIndex = statusFlow.indexOf(newStatus)

        if (nextIndex !== currentIndex + 1) {
          throw new Error(
            'Status must move forward one step at a time.'
          )
        }

        updatedAppointment = {
          ...a,
          status: newStatus
        }

        return updatedAppointment
      }

      return a
    })

    if (!updatedAppointment) {
      throw new Error('Appointment not found.')
    }

    saveAppointments(updated)

    return updatedAppointment
  }
}

