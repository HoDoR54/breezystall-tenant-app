import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'

import { authApi } from './api'
import { authErrorMessage } from './errors'
import { useAuthStore } from './store'

export default function ForcePasswordChangePage() {
  const user = useAuthStore((s) => s.user)
  const clear = useAuthStore((s) => s.clear)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [clientError, setClientError] = useState<string | null>(null)

  const changePassword = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      // The backend revokes every refresh token on password change, so the
      // session cannot be kept — send the user back to login.
      clear()
      window.location.assign('/login?passwordChanged=1')
    },
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setClientError(null)

    if (!currentPassword) {
      setClientError('Enter your current password.')
      return
    }
    if (newPassword.length < 8) {
      setClientError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setClientError('Passwords do not match.')
      return
    }

    changePassword.mutate({ currentPassword, newPassword })
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <div className="auth-head">
          <img src="/logo.png" alt="BreezyStall logo" className="auth-logo" />
          <h1 className="auth-title">
            Set a new password <em>to continue</em>
          </h1>
          <p className="auth-subtitle">
            Your account was created with a temporary password
            {user?.email ? ` for ${user.email}` : ''}. Choose a new one to
            continue.
          </p>
        </div>

        <label className="field">
          <span className="field-label">Current password</span>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </label>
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
          <span className="field-label">Confirm new password</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </label>

        {(clientError || changePassword.error) && (
          <p role="alert" className="form-error">
            {clientError ?? authErrorMessage(changePassword.error)}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={changePassword.isPending}
        >
          {changePassword.isPending && <Loader2 className="spin" size={16} />}
          Update password
        </button>
      </form>
    </div>
  )
}
