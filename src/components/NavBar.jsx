import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { token, role, logout } = useAuth()
  const navigate = useNavigate()
  const signOut = () => { logout(); navigate('/') }
  return <header className="navbar"><Link className="brand" to="/"><span className="brand-mark">✚</span> MediSlot</Link>
    <nav>
      <NavLink to="/">Login</NavLink>
      {token && <><NavLink to="/book">Book Appointment</NavLink><NavLink to="/appointments">My Appointments</NavLink>{role === 'doctor' && <NavLink to="/doctor">Doctor Panel</NavLink>}</>}
      {token && <button className="nav-logout" onClick={signOut}>Logout</button>}
    </nav>
  </header>
}
