const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export async function apiRequest(path, { method = 'GET', token, body, headers = {} } = {}) {
  if (!API_URL) throw new Error('VITE_API_URL is not configured. Set it in the frontend .env file.')

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch (cause) {
    if (cause?.name === 'AbortError') throw cause
    throw new Error(`Could not reach the MediSlot API at ${API_URL}. Check that the backend is running and allows this frontend origin.`)
  }

  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  if (!response.ok) {
    const message = data?.message || data?.detail || (typeof data === 'string' && data) ||
      (response.status === 401 ? 'Invalid email or password.' : `Request failed (${response.status})`)
    const error = new Error(message)
    error.status = response.status
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event('medislot:unauthorized'))
      error.message = 'Your session has expired. Please sign in again.'
    }
    throw error
  }
  return data
}

export const api = {
  login: (credentials) => apiRequest('/api/v1/auth/login', { method: 'POST', body: credentials }),
  doctors: (token) => apiRequest('/api/v1/doctors', { token }),
  bookAppointment: (payload, token) => apiRequest('/api/v1/appointments', { method: 'POST', body: payload, token }),
  myAppointments: (token) => apiRequest('/api/v1/appointments/my', { token }),
  cancelAppointment: (id, token) => apiRequest(`/api/v1/appointments/${id}/cancel`, { method: 'PATCH', token }),
  doctorAppointments: (token) => apiRequest('/api/v1/appointments/doctor', { token }),
}
