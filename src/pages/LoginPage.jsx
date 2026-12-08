import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roles = [
  { id: 'patient', title: 'Patient', detail: 'Book and manage visits', icon: '♡' },
  { id: 'doctor', title: 'Doctor', detail: 'Manage your patient queue', icon: '✚' },
  { id: 'admin', title: 'Admin', detail: 'Oversee clinic operations', icon: '▦' },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [consultationFee, setConsultationFee] = useState('500')
  const [authorizationCode, setAuthorizationCode] = useState('')
  const [role, setRole] = useState('patient')
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const { login, register: registerUser } = useAuth()
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setError(''); setNotice(''); setBusy(true)
    try {
      if (register) {
        const payload = { name, email, password, phone, role }
        if (role !== 'patient') payload.authorizationCode = authorizationCode
        if (role === 'doctor') { payload.specialization = specialization; payload.consultationFee = Number(consultationFee) }
        await registerUser(payload)
        setRegister(false); setRole('patient'); setPassword(''); setAuthorizationCode('')
        setNotice(`Your ${role} account has been created. Sign in to continue.`)
      } else {
        const auth = await login(email, password, role)
        navigate(auth.role === 'admin' ? '/admin' : auth.role === 'doctor' ? '/doctor' : '/book', { replace: true })
      }
    } catch (err) { setError(err.message || 'Authentication failed.') }
    finally { setBusy(false) }
  }

  const changeMode = () => {
    setRegister(v => !v); setRole('patient'); setError(''); setNotice('')
  }

  return <main className="auth-layout">
    <section className="auth-intro">
      <div className="eyebrow">CARE, WITHOUT THE WAIT</div>
      <h1>Your health.<br /><span>On your schedule.</span></h1>
      <p>One connected clinic experience for patients, doctors and administrators. Book trusted specialists, coordinate care and keep every visit moving.</p>
      <div className="intro-note"><span>✓</span><div><strong>Simple, secure clinic access</strong><small>Your workspace is selected according to your account role.</small></div></div>
      <div className="auth-trust"><span>● Secure sign in</span><span>● Role-based access</span><span>● Appointment tracking</span></div>
    </section>

    <section className="login-card">
      <div className="card-icon">✚</div>
      <div className="eyebrow">MEDISLOT PORTAL</div>
      <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
      <p className="muted">{register ? 'Choose your account type and complete the details below.' : 'Choose your account type to continue to the right workspace.'}</p>

      <div className="role-picker" role="group" aria-label={register ? 'Choose role for new account' : 'Choose account role'}>
        {roles.map(item => <button key={item.id} type="button" className={`role-option ${role === item.id ? 'selected' : ''}`} onClick={() => { setRole(item.id); setError(''); setNotice('') }} aria-pressed={role === item.id}>
          <span className="role-option-icon">{item.icon}</span><span className="role-option-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><span className="role-check">{role === item.id ? '✓' : ''}</span>
        </button>)}
      </div>

      {register && <div className="patient-registration-note">{role === 'patient' ? 'Create a patient account to book and manage clinic appointments.' : `Create a ${role} account using the authorization code provided by the clinic administrator.`}</div>}
      <form onSubmit={submit}>
        {register && <>
          <label>Full name<input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" autoComplete="name" required /></label>
          <label>Phone number<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile number" pattern="[0-9]{10}" maxLength="10" autoComplete="tel" required /></label>
        </>}
        {register && role === 'doctor' && <>
          <label>Specialization<input value={specialization} onChange={e => setSpecialization(e.target.value)} placeholder="e.g. Cardiologist" required /></label>
          <label>Consultation fee (₹)<input type="number" min="100" max="5000" value={consultationFee} onChange={e => setConsultationFee(e.target.value)} required /></label>
        </>}
        {register && role !== 'patient' && <label>Authorization code<input type="password" value={authorizationCode} onChange={e => setAuthorizationCode(e.target.value)} placeholder="Enter code provided by clinic admin" autoComplete="off" required /></label>}
        <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="username" required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" minLength="6" autoComplete={register ? 'new-password' : 'current-password'} required /></label>
        {error && <div className="alert error" role="alert">{error}</div>}
        {notice && <div className="alert success" role="status">{notice}</div>}
        <button className="button button-primary full auth-submit" disabled={busy}>{busy ? 'Please wait…' : register ? `Create ${roles.find(r => r.id === role)?.title} account` : `Continue as ${roles.find(r => r.id === role)?.title}`}</button>
      </form>
      <button className="text-button auth-switch" type="button" onClick={changeMode}>{register ? 'Already have an account? Sign in' : 'New here? Create an account'}</button>
      <div className="login-footnote">Secure role-based registration. Doctor and Admin sign-ups require a valid clinic authorization code.</div>
    </section>
  </main>
}
