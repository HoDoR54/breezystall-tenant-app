import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { scheduleRefreshAt } from '../lib/api'
import { useAuthStore } from '../features/auth/store'
import { useMe } from '../features/auth/hooks'

export default function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const expiresAt = useAuthStore((s) => s.expiresAt)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  const { data: me, isError, isPending } = useMe()

  useEffect(() => {
    if (expiresAt) scheduleRefreshAt(expiresAt)
  }, [expiresAt])

  useEffect(() => {
    if (me) useAuthStore.getState().setUser(me)
  }, [me])

  if (!accessToken || isError) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!user && (isPending || me)) {
    return (
      <div className="auth-page">
        <p className="auth-subtitle">Loading your workspace…</p>
      </div>
    )
  }

  if (user?.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }

  return <Outlet />
}
