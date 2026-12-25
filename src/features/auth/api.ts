import { api } from '../../lib/api'
import type { ApiResponse } from '../../lib/types'

export interface RoleRef {
  id: string
  name: string
}

export interface AuthUser {
  id: string
  tenantId: string
  firstName: string
  lastName: string
  email: string
  role: RoleRef | null
  permissions: string[]
}

export interface AuthSession {
  accessToken: string | null
  refreshToken: string | null
  expiresIn: number | null
  user: AuthUser | null
  requiresTwoFactor: boolean
  twoFactorToken: string | null
}

export interface LoginRequest {
  tenantSlug: string
  email: string
  password: string
}

export interface TwoFactorChallenge {
  tenantSlug: string
  twoFactorToken: string
}

export interface TwoFactorVerifyRequest extends TwoFactorChallenge {
  code: string
}

export const authApi = {
  login: (body: LoginRequest) =>
    api
      .post<ApiResponse<AuthSession>>('/tenant/auth/login', body)
      .then((res) => res.data.data),

  verifyTwoFactor: (body: TwoFactorVerifyRequest) =>
    api
      .post<ApiResponse<AuthSession>>('/tenant/auth/two-factor/verify', body)
      .then((res) => res.data.data),

  requestTwoFactorCode: (body: TwoFactorChallenge) =>
    api.post('/tenant/auth/two-factor/request', body).then((res) => res.data),

  me: () =>
    api
      .get<ApiResponse<AuthUser>>('/tenant/auth/me')
      .then((res) => res.data.data),

  logout: (tenantSlug: string, refreshToken: string) =>
    api.post('/tenant/auth/logout', { tenantSlug, refreshToken }),
}
