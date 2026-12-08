
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async event => {
    event.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    try {
      await login(email, password)
      navigate('/book', { replace: true })
    } catch {
      setError('Unable to login.')
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <div className="eyebrow">CARE, WITHOUT THE WAIT</div>
        <h1>
          Your health.<br />
          <span>On your schedule.</span>
        </h1>
        <p>
          Book trusted specialists and manage appointments
          in one place.
        </p>
      </section>

      <section className="login-card">
        <div className="card-icon">✚</div>
        <h2>Welcome to MediSlot</h2>
        <p className="muted">
          Enter any email and password to continue.
        </p>

        <form onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter any password"
            />
          </label>

          {error && <div className="alert error">{error}</div>}

          <button className="button button-primary full">
            Continue
          </button>
        </form>
      </section>
    </main>
  )
}

