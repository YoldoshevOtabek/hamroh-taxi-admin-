import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuthHydrated, useAuthStore } from './store/authStore'
import { AdminLayout } from './layouts/AdminLayout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { UsersPage } from './pages/UsersPage'
import { TripsPage } from './pages/TripsPage'
import { RequestsPage } from './pages/RequestsPage'
import { FeedbackPage } from './pages/FeedbackPage'
import { PopularRoutesPage } from './pages/PopularRoutesPage'

function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return children
}

export function App() {
  const hydrated = useAuthHydrated()
  const token = useAuthStore((s) => s.token)

  if (!hydrated) {
    return (
      <p className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Yuklanmoqda…
      </p>
    )
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="trips" element={<TripsPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="popular-routes" element={<PopularRoutesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}