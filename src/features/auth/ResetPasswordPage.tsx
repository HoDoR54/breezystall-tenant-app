import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'

import { authApi } from './api'
import { authErrorMessage } from './errors'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const tenantSlug = searchParams.get('tenantSlug') ?? ''
  const token = searchParams.get('token') ?? ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [clientError, setClientError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const mutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => setDone(true),
  })

  const validLink = tenantSlug.length > 0 && token.length > 0

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setClientError(null)

    if (newPassword.length < 8) {
      setClientError('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setClientError('Passwords do not match.')
      return
    }

    mutation.mutate({ tenantSlug, token, newPassword })
  }

  if (!validLink) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-head">
            <img src="/logo.png" alt="BreezyStall logo" className="auth-logo" />
            <h1 className="auth-title">
              Invalid <em>reset link</em>
            </h1>
            <p className="auth-subtitle">
              This password reset link is missing its workspace or token.
            </p>
          </div>
          <Link className="link-btn" to="/forgot-password">
            Request a new reset link
          </Link>
          <Link className="link-btn" to="/login">
            Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <div className="auth-head">
          <img src="/logo.png" alt="BreezyStall logo" className="auth-logo" />
          <h1 className="auth-title">
            Choose a <em>new password</em>
          </h1>
          <p className="auth-subtitle">
            Enter a new password for your account.
          </p>
        </div>

        {done ? (
          <>
            <p className="form-success">
              Your password has been updated. You can sign in now.
            </p>
            <Link className="btn btn-primary btn-block" to="/login">
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <label className="field">
              <span className="field-label">New password</span>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Confirm password</span>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </label>

            {(clientError || mutation.error) && (
              <p role="alert" className="form-error">
                {clientError ?? authErrorMessage(mutation.error)}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={mutation.isPending}
            >
              {mutation.isPending && <Loader2 className="spin" size={16} />}
              Update password
            </button>
          </>
        )}
      </form>
    </div>
  )
}
