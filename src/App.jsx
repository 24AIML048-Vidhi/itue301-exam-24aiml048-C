import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'))

function App() {
  return <BrowserRouter><NavBar/><Routes>
    <Route path="/" element={<LoginPage/>}/>
    <Route element={<ProtectedRoute allowedRoles={['patient','doctor']}/> }>
      <Route path="/book" element={<BookAppointmentPage/>}/>
      <Route path="/appointments" element={<MyAppointmentsPage/>}/>
    </Route>
    <Route element={<ProtectedRoute allowedRoles={['doctor']}/> }>
      <Route path="/doctor" element={<Suspense fallback={<div className="loading-state">Loading doctor dashboard…</div>}><DoctorPanel/></Suspense>}/>
    </Route>
    <Route path="*" element={<main className="page-container"><div className="empty-state"><h2>Page not found</h2><Link to="/">Return to login</Link></div></main>}/>
  </Routes><footer className="footer">© {new Date().getFullYear()} MediSlot Clinic · Your care, made simpler</footer></BrowserRouter>
}
export default App
