import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
export default function NavBar() {
 const { token, role, user, logout } = useAuth(); const navigate = useNavigate()
 const signOut = () => { logout(); navigate('/', { replace:true }) }
 return <header className="navbar"><Link className="brand" to={token ? (role==='admin'?'/admin':role==='doctor'?'/doctor':'/book') : '/'}><span className="brand-mark">✚</span> MediSlot</Link><nav>
 {!token ? <NavLink to="/">Sign in</NavLink> : <><span className="nav-user">{user?.name || 'Account'} <small>{role}</small></span>{role === 'patient' && <><NavLink to="/book">Book appointment</NavLink><NavLink to="/my-appointments">My appointments</NavLink></>}{role === 'doctor' && <NavLink to="/doctor">Doctor workspace</NavLink>}{role === 'admin' && <NavLink to="/admin">Admin overview</NavLink>}<button className="nav-logout" onClick={signOut}>Logout</button></>}
 </nav></header>
}
