import { useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Overview from './pages/Overview'
import Campaigns from './pages/Campaigns'
import Audience from './pages/Audience'
import Marketplace from './pages/Marketplace'
import Payments from './pages/Payments'
import ReferralCenter from './pages/ReferralCenter'
import Analytics from './pages/Analytics'
import MyPartnership from './pages/MyPartnership'
import Achievements from './pages/Achievements'
import Notifications from './pages/Notifications'
import Resources from './pages/Resources'
import Support from './pages/Support'
import AdminDashboard from './pages/AdminDashboard'
import Reports from './pages/Reports'
import SettingsPage from './pages/Settings'
import AuthPage from './pages/Auth'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'

function ProtectedLayout() {
  const { user, loading, isPartner, role } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Loading workspace...</div>
  }

  if (role === 'admin') {
    return location.pathname === '/admin' || location.pathname === '/materials'
      ? <Outlet />
      : <Navigate to="/admin" replace />
  }

  if (!user || !isPartner) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  }
  if (role === 'applicant' && location.pathname !== '/application-status') return <Navigate to="/application-status" replace />
  if (role !== 'applicant' && location.pathname === '/application-status') return <Navigate to="/overview" replace />

  return <Outlet />
}

function AdminRoute() {
  const { role, loading } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Checking administrator access...</div>
  return role === 'admin' ? <AdminDashboard /> : <Navigate to="/overview" replace />
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <AuthProvider>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<ProtectedLayout />}>
          <Route element={
            <div className="min-h-screen overflow-x-hidden bg-slate-50">
              <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
              <div className="min-w-0 overflow-x-hidden lg:pl-60">
                <Topbar onMenu={() => setMobileOpen(true)} />
                <main className="mx-auto w-full max-w-[1380px] min-w-0 px-4 py-6 sm:px-6 lg:px-8"><Outlet /></main>
              </div>
            </div>
          }>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/partnership" element={<MyPartnership />} />
            <Route path="/application-status" element={<MyPartnership />} />
            <Route path="/referrals" element={<ReferralCenter />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/audience" element={<Audience />} />
            <Route path="/materials" element={<Resources />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/support" element={<Support />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/admin" element={<AdminRoute />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Routes>
    </AuthProvider>
  )
}