import type { ReactNode } from 'react'

import { useHasPermission } from './hooks'

interface CanProps {
  permission: string | string[]
  children: ReactNode
  fallback?: ReactNode
}

export function Can({ permission, children, fallback = null }: CanProps) {
  return useHasPermission(permission) ? <>{children}</> : <>{fallback}</>
}
