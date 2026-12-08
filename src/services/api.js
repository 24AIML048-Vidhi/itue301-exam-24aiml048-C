
const APPOINTMENTS_KEY = 'medislot_appointments'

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
    isAvailable: true
  }
]

function getAppointments() {
  try {
    return JSON.parse(
      localStorage.getItem(APPOINTMENTS_KEY)
    ) || []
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

export const api = {
  async doctors() {
    return doctors
  },

  async myAppointments() {
    return getAppointments()
  },

  async bookAppointment(payload, user) {
    const appointments = getAppointments()

    const doctor = doctors.find(
      d => d.id === payload.doctorId
    )

    if (!doctor) {
      throw new Error('Please select a valid doctor.')
    }

    const slotTaken = appointments.some(a =>
      a.doctorId === payload.doctorId &&
      a.date === payload.date &&
      a.timeSlot === payload.timeSlot &&
      a.status !== 'cancelled'
    )

    if (slotTaken) {
      throw new Error(
        'This time slot is already booked. Please select another slot.'
      )
    }

    const appointment = {
      id: Date.now().toString(),
      appointmentNo: `MED${Date.now().toString().slice(-6)}`,
      patientId: user?.id || 'guest',
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      date: payload.date,
      timeSlot: payload.timeSlot,
      visitType: payload.visitType,
      status: 'booked',
      fee: payload.visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee
    }

    appointments.push(appointment)
    saveAppointments(appointments)

    return appointment
  },

  async cancelAppointment(id) {
    const appointments = getAppointments()

    let updatedAppointment = null

    const updated = appointments.map(a => {
      if (String(a.id) === String(id)) {
        updatedAppointment = {
          ...a,
          status: 'cancelled'
        }

        return updatedAppointment
      }

      return a
    })

    saveAppointments(updated)

    if (!updatedAppointment) {
      throw new Error('Appointment not found.')
    }

    return updatedAppointment
  }
}
