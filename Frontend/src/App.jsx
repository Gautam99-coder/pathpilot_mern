import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'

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
import CareerWelcomeModal from './components/shared/CareerWelcomeModal'
import PilotFriendWidget from './components/shared/PilotFriendWidget'
import LegacyRouteRedirect from './components/shared/LegacyRouteRedirect'

function AppRoutes() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <>
      <PathPilotIntro />
      {isHome && <CareerWelcomeModal />}
      <PilotFriendWidget />
      <div key={pathname} className="route-transition">
        <Routes>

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

        {/* Keep old shared links working while hiding role names in new URLs. */}
        <Route path="/guest/*" element={<LegacyRouteRedirect />} />
        <Route path="/user/*" element={<LegacyRouteRedirect />} />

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
