import { api } from '../../lib/api'
import type { ApiResponse } from '../../lib/types'

export type TwoFactorMethod = 'EMAIL' | 'GOOGLE_AUTHENTICATOR'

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
  enabled: boolean
  emailVerified: boolean
  twoFactorEnabled: boolean
  twoFactorMethod: TwoFactorMethod | null
  mustChangePassword: boolean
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

export interface TwoFactorSetupResponse {
  secret: string | null
  otpAuthUri: string | null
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

  forgotPassword: (body: { tenantSlug: string; email: string }) =>
    api.post('/tenant/auth/forgot-password', body).then((res) => res.data),

  resetPassword: (body: {
    tenantSlug: string
    token: string
    newPassword: string
  }) => api.post('/tenant/auth/reset-password', body).then((res) => res.data),

  me: () =>
    api
      .get<ApiResponse<AuthUser>>('/tenant/auth/me')
      .then((res) => res.data.data),

  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api.post('/tenant/auth/change-password', body),

  setupTwoFactor: (type: TwoFactorMethod) =>
    api
      .post('/tenant/auth/two-factor/setup', { type })
      .then((res) =>
        res.status === 204
          ? null
          : (res.data as ApiResponse<TwoFactorSetupResponse>).data
      ),

  requestTwoFactorEnrollmentCode: () =>
    api.post('/tenant/auth/two-factor/request', {}).then((res) => res.data),

  verifyTwoFactorEnrollment: (code: string) =>
    api.post('/tenant/auth/two-factor/verify', { code }),

  disableTwoFactor: (password: string) =>
    api.post('/tenant/auth/two-factor/disable', { password }),

  logout: (tenantSlug: string, refreshToken: string) =>
    api.post('/tenant/auth/logout', { tenantSlug, refreshToken }),
}
