import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

import { ApiError } from '../../lib/types'
import { scheduleRefresh } from '../../lib/api'
import { authApi } from './api'
import { clearHandoff, readHandoff } from './handoff'
import type { TwoFactorChallenge } from './api'
import { useLogin, useVerifyTwoFactor } from './hooks'
import { useAuthStore } from './store'

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.errorCode) {
      case 'TENANT_NOT_FOUND':
        return 'Workspace not found. Check the workspace slug.'
      case 'TENANT_NOT_ACTIVE':
        return error.message || 'This workspace is not active.'
      case 'AUTH_INVALID_CREDENTIALS':
      case 'TENANT_USER_NOT_FOUND':
        return 'Invalid email or password'
      case 'AUTH_ACCOUNT_DISABLED':
        return error.message || 'This account is disabled.'
      case 'AUTH_INVALID_TWO_FACTOR_CODE':
        return 'Invalid verification code. Try again.'
      case 'VALIDATION_ERROR': {
        const first = Object.values(error.validationErrors ?? {})[0]
        if (first) return first
        break
      }
    }
    if (error.status === 404) return 'Workspace not found. Check the workspace slug.'
  }
  return 'Something went wrong. Please try again.'
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const passwordChanged = searchParams.get('passwordChanged') === '1'
  const accessToken = useAuthStore((s) => s.accessToken)
  const setSession = useAuthStore((s) => s.setSession)
  const login = useLogin()
  const verifyTwoFactor = useVerifyTwoFactor()

  const [tenantSlug, setTenantSlug] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // Session handed off from the landing site's login form via URL fragment.
  const [handoff] = useState(() => {
    const h = readHandoff()
    if (h) clearHandoff()
    return h
  })
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(() =>
    handoff?.session.requiresTwoFactor && handoff.session.twoFactorToken
      ? { tenantSlug: handoff.tenantSlug, twoFactorToken: handoff.session.twoFactorToken }
      : null
  )
  const [code, setCode] = useState('')
  const [requestCodeState, setRequestCodeState] = useState<'idle' | 'sending' | 'sent'>('idle')

  useEffect(() => {
    const session = handoff?.session
    if (session?.accessToken && session.expiresIn && handoff) {
      setSession(session, handoff.tenantSlug)
      scheduleRefresh(session.expiresIn)
      navigate('/', { replace: true })
    }
  }, [handoff, navigate, setSession])

  if (accessToken) {
    return <Navigate to="/" replace />
  }

  const onCredentialsSubmit = (e: FormEvent) => {
    e.preventDefault()
    const slug = tenantSlug.trim()
    login.mutate(
      { tenantSlug: slug, email: email.trim(), password },
      {
        onSuccess: (session) => {
          if (session.requiresTwoFactor && session.twoFactorToken) {
            setChallenge({ tenantSlug: slug, twoFactorToken: session.twoFactorToken })
            setCode('')
            setRequestCodeState('idle')
          } else {
            navigate('/', { replace: true })
          }
        },
      }
    )
  }

  const onSendCode = async () => {
    if (!challenge) return
    setRequestCodeState('sending')
    try {
      await authApi.requestTwoFactorCode(challenge)
      setRequestCodeState('sent')
    } catch {
      setRequestCodeState('idle')
    }
  }

  const onTwoFactorSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!challenge) return
    verifyTwoFactor.mutate(
      { ...challenge, code: code.trim() },
      { onSuccess: () => navigate('/', { replace: true }) }
    )
  }

  const pending = login.isPending || verifyTwoFactor.isPending
  const error = login.error ?? verifyTwoFactor.error

  return (
    <div className="auth-page">
      <form
        className="auth-card"
        onSubmit={challenge ? onTwoFactorSubmit : onCredentialsSubmit}
        noValidate
      >
        <div className="auth-head">
          <img src="/logo.png" alt="BreezyStall logo" className="auth-logo" />
          <h1 className="auth-title">
            {challenge ? 'Two-factor' : 'Sign in'} <em>to BreezyStall</em>
          </h1>
          <p className="auth-subtitle">
            {challenge
              ? 'Enter the 6-digit code from your authenticator app, or request an email code.'
              : 'Enter your workspace and account details.'}
          </p>
        </div>

        {passwordChanged && (
          <p className="form-success">
            Password updated. Sign in with your new password.
          </p>
        )}

        {!challenge ? (
          <>
            <label className="field">
              <span className="field-label">Workspace</span>
              <input
                className="input"
                type="text"
                autoComplete="organization"
                placeholder="your-shop"
                value={tenantSlug}
                onChange={(e) => setTenantSlug(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Email</span>
              <input
                className="input"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Password</span>
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <Link className="link-btn" to="/forgot-password">
              Forgot password?
            </Link>
          </>
        ) : (
          <>
            <label className="field">
              <span className="field-label">Verification code</span>
              <input
                className="input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                required
              />
            </label>
            <button
              type="button"
              className="link-btn"
              onClick={onSendCode}
              disabled={requestCodeState === 'sending'}
            >
              {requestCodeState === 'sending'
                ? 'Sending…'
                : requestCodeState === 'sent'
                  ? 'Code sent — check your email'
                  : 'Email me a code instead'}
            </button>
          </>
        )}

        {error && (
          <p role="alert" className="form-error">
            {errorMessage(error)}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
          {pending && <Loader2 className="spin" size={16} />}
          {challenge ? 'Verify' : 'Sign in'}
        </button>

        {challenge && (
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setChallenge(null)
              verifyTwoFactor.reset()
            }}
          >
            Back to sign in
          </button>
        )}
      </form>
    </div>
  )
}
