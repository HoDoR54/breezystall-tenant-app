import { useMutation, useQuery } from '@tanstack/react-query'

import { authApi } from './api'
import type { TwoFactorVerifyRequest } from './api'
import { useAuthStore } from './store'
import { scheduleRefresh } from '../../lib/api'

const EMPTY_PERMISSIONS: string[] = []

export function hasPermission(
  permissions: string[],
  permission: string | string[]
): boolean {
  const required = Array.isArray(permission) ? permission : [permission]
  return required.every((p) => permissions.includes(p))
}

export function usePermissions(): string[] {
  return useAuthStore((s) => s.user?.permissions ?? EMPTY_PERMISSIONS)
}

export function useHasPermission(permission: string | string[]): boolean {
  return hasPermission(usePermissions(), permission)
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession)

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (session, variables) => {
      // requiresTwoFactor → no tokens yet; the login page handles the challenge.
      if (session.accessToken && session.expiresIn) {
        setSession(session, variables.tenantSlug)
        scheduleRefresh(session.expiresIn)
      }
    },
  })
}

export function useVerifyTwoFactor() {
  const setSession = useAuthStore((s) => s.setSession)

  return useMutation({
    mutationFn: (body: TwoFactorVerifyRequest) => authApi.verifyTwoFactor(body),
    onSuccess: (session, variables) => {
      if (session?.accessToken && session.expiresIn) {
        setSession(session, variables.tenantSlug)
        scheduleRefresh(session.expiresIn)
      }
    },
  })
}

export function useMe() {
  const accessToken = useAuthStore((s) => s.accessToken)
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.me,
    enabled: !!accessToken,
    staleTime: 60_000,
  })
}

export function useLogout() {
  return useMutation({
    mutationFn: () => {
      const { refreshToken, tenantSlug } = useAuthStore.getState()
      return refreshToken && tenantSlug
        ? authApi.logout(tenantSlug, refreshToken).catch(() => {})
        : Promise.resolve()
    },
    onSettled: () => {
      useAuthStore.getState().clear()
      window.location.assign('/login')
    },
  })
}
