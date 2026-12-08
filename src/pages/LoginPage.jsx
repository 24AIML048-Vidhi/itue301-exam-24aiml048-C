
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Demo login: use the entered details without validating them.
      const result = await login(
        email.trim() || 'guest@medislot.local',
        password || 'demo123'
      )

      navigate(
        location.state?.from?.pathname ||
          (result?.role === 'doctor' ? '/doctor' : '/book'),
        { replace: true }
      )
    } catch (err) {
      setError(
        err.message ||
          'Login failed. Please check your authentication settings.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <div className="eyebrow">CARE, WITHOUT THE WAIT</div>

        <h1>
          Your health.
          <br />
          <span>On your schedule.</span>
        </h1>

        <p>
          Book trusted specialists, manage appointments and stay connected
          to your care team — all in one place.
        </p>

        <div className="intro-note">
          <span>✚</span>
          <div>
            <strong>Simple appointment management</strong>
            <small>
              Find a doctor and choose a time that works for you.
            </small>
          </div>
        </div>
      </section>

      <section className="login-card">
        <div className="card-icon">✚</div>

        <h2>Welcome</h2>
        <p className="muted">
          Continue to MediSlot — demo access enabled
        </p>

        <form onSubmit={submit}>
          <label>
            Email address
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter any email (optional)"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter anything (optional)"
            />
          </label>

          {error && (
            <div className="alert error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="button button-primary full"
            disabled={loading}
          >
            {loading ? 'Opening MediSlot...' : 'Continue to MediSlot'}
          </button>
        </form>

        <p className="muted">
          Demo mode: enter any details to continue.
        </p>
      </section>
    </main>
  )
}

