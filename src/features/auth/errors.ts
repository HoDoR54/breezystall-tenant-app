import { ApiError } from '../../lib/types'

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.'

export function authErrorMessage(
  error: unknown,
  fallback: string = DEFAULT_MESSAGE
): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : fallback
  }

  if (error.errorCode === 'VALIDATION_ERROR') {
    const first = Object.values(error.validationErrors ?? {})[0]
    if (first) return first
  }

  switch (error.errorCode) {
    case 'TENANT_NOT_FOUND':
      return 'Workspace not found. Check the workspace slug.'
    case 'TENANT_NOT_ACTIVE':
      return error.message || 'This workspace is not active.'
    case 'AUTH_INVALID_CREDENTIALS':
    case 'TENANT_USER_NOT_FOUND':
    case 'AUTH_INVALID_CURRENT_PASSWORD':
      return 'Current password is incorrect.'
    case 'AUTH_PASSWORD_UNCHANGED':
      return 'New password must be different from the current password.'
    case 'AUTH_ACCOUNT_DISABLED':
      return error.message || 'This account is disabled.'
    case 'AUTH_INVALID_TWO_FACTOR_CODE':
      return 'Invalid verification code. Try again.'
    case 'AUTH_INVALID_RESET_TOKEN':
      return 'This reset link is invalid or has expired.'
    case 'AUTH_TWO_FACTOR_ALREADY_ENABLED':
      return 'Two-factor authentication is already enabled.'
    case 'AUTH_TWO_FACTOR_NOT_ENROLLED':
      return 'Two-factor authentication is not enabled.'
    case 'AUTH_TWO_FACTOR_NOT_PENDING':
      return 'No two-factor setup is in progress.'
    case 'AUTH_TWO_FACTOR_EMAIL_ONLY':
      return 'Verification codes can only be sent for email two-factor.'
  }

  if (error.status === 404) {
    return 'Workspace not found. Check the workspace slug.'
  }

  return error.message || fallback
}
