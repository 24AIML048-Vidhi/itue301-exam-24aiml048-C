import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
export default function NavBar() {
 const { token, role, logout } = useAuth(); const navigate = useNavigate()
 const signOut = () => { logout(); navigate('/', { replace:true }) }
 return <header className="navbar"><Link className="brand" to="/"><span className="brand-mark">✚</span> MediSlot</Link><nav>
 {!token ? <NavLink to="/">Login</NavLink> : <><NavLink to="/book">Book Appointment</NavLink>{role === 'patient' && <NavLink to="/my-appointments">My Appointments</NavLink>}{role === 'doctor' && <NavLink to="/doctor">Doctor Panel</NavLink>}<button className="nav-logout" onClick={signOut}>Logout</button></>}
 </nav></header>
}
