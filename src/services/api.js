const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
async function request(path, options = {}) {
  const auth = JSON.parse(localStorage.getItem('medislot_auth') || '{}')
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}), ...options.headers }
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) { const err = new Error(data.message || 'Request failed'); err.status = response.status; err.details = data.errors; throw err }
  return data
}
export const api = {
  login: (email, password, role) => request('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password, role }) }),
  register: payload => request('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  doctors: async () => { const d = await request('/api/v1/doctors'); return d.doctors || d.data || d },
  myAppointments: async () => { const d = await request('/api/v1/appointments/my'); return d.appointments || d.data || d },
  doctorAppointments: async () => { const d = await request('/api/v1/appointments/doctor'); return d.appointments || d.data || d },
  bookAppointment: async payload => { const d = await request('/api/v1/appointments', { method: 'POST', body: JSON.stringify(payload) }); return d.appointment || d.data || d },
  cancelAppointment: async id => { const d = await request(`/api/v1/appointments/${id}/cancel`, { method: 'PATCH' }); return d.appointment || d.data || d },
  updateAppointmentStatus: async (id, status) => { const d = await request(`/api/v1/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); return d.appointment || d.data || d },
  adminDashboard: async () => request('/api/v1/admin/dashboard')
}
