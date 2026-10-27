import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

// Auth
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'

// Routes
import { guestRoutes } from './routes/guestRoutes'
import { userRoutes } from './routes/userRoutes'
import { adminRoutes } from './routes/adminRoutes'
import PublicRoute from './components/guards/PublicRoute'

// NotFound
import NotFound from './pages/NotFound'
import PathPilotIntro from './components/shared/PathPilotIntro'
import ThemeToggle from './components/shared/ThemeToggle'

function AppRoutes() {
  const { pathname } = useLocation()

  return (
    <>
      <PathPilotIntro />
      <ThemeToggle />
      <div key={pathname} className="route-transition">
        <Routes>

        {/* Redirect */}
        <Route path="/" element={<Navigate to="/guest/home" replace />} />

        {/* Auth */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Modular Routes */}
        {guestRoutes}
        {userRoutes}
        {adminRoutes}

        {/* 404 */}
        <Route path="*" element={<NotFound />} />

        </Routes>
      </div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
