import { useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Overview from './pages/Overview'
import Campaigns from './pages/Campaigns'
import Audience from './pages/Audience'
import Marketplace from './pages/Marketplace'
import Payments from './pages/Payments'
import AuthPage from './pages/Auth'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'

function ProtectedLayout() {
  const { user, loading, isPartner } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Loading workspace...</div>
  }

  if (!user || !isPartner) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <AuthProvider>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<ProtectedLayout />}>
          <Route element={
            <div className="min-h-screen bg-slate-50">
              <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
              <div className="min-w-0 lg:pl-60">
                <Topbar onMenu={() => setMobileOpen(true)} />
                <main className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 lg:px-8"><Outlet /></main>
              </div>
            </div>
          }>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/audience" element={<Audience />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/payments" element={<Payments />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Routes>
    </AuthProvider>
  )
}