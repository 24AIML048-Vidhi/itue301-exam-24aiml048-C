
import { lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from 'react-router-dom'

import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'

import LoginPage from './pages/LoginPage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'

const DoctorPanel = lazy(
  () => import('./pages/DoctorPanel')
)

function App() {
  return (
    <BrowserRouter>
      <NavBar />

      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/appointments" element={<MyAppointmentsPage />} />
          <Route path="/my-appointments" element={<MyAppointmentsPage />} />

          <Route
            path="/doctor"
            element={
              <Suspense fallback={
                <div className="loading-state">
                  Loading doctor tools…
                </div>
              }>
                <DoctorPanel />
              </Suspense>
            }
          />
        </Route>

        <Route
          path="*"
          element={
            <main className="page-container">
              <h2>Page not found</h2>
              <Link to="/">Return to login</Link>
            </main>
          }
        />
      </Routes>

      <footer className="footer">
        © {new Date().getFullYear()} MediSlot Clinic
      </footer>
    </BrowserRouter>
  )
}

export default App
