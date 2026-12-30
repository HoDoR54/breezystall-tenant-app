import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

import { useHasPermission } from '../features/auth/hooks'

interface RequirePermissionProps {
  permission: string | string[]
  children: ReactNode
}

export default function RequirePermission({
  permission,
  children,
}: RequirePermissionProps) {
  const allowed = useHasPermission(permission)

  if (!allowed) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
