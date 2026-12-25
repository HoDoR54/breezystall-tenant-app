import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { AuthSession, AuthUser } from './api'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  expiresAt: number | null
  tenantSlug: string | null
  user: AuthUser | null
  setSession: (session: AuthSession, tenantSlug: string) => void
  setUser: (user: AuthUser) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      tenantSlug: null,
      user: null,
      setSession: (session, tenantSlug) =>
        set({
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
          expiresAt: session.expiresIn ? Date.now() + session.expiresIn * 1000 : null,
          tenantSlug,
          user: session.user ?? null,
        }),
      setUser: (user) => set({ user }),
      clear: () =>
        set({
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          tenantSlug: null,
          user: null,
        }),
    }),
    { name: 'breezystall-tenant-auth' }
  )
)
