import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'

import { authApi } from './api'
import { authErrorMessage } from './errors'
import { useMe } from './hooks'
import { useAuthStore } from './store'
import TwoFactorSettings from './TwoFactorSettings'

const METHOD_LABELS = {
  EMAIL: 'Email code',
  GOOGLE_AUTHENTICATOR: 'Authenticator app',
} as const

export default function ProfilePage() {
  const storeUser = useAuthStore((s) => s.user)
  const tenantSlug = useAuthStore((s) => s.tenantSlug)
  const clear = useAuthStore((s) => s.clear)
  const { data: me } = useMe()
  const user = me ?? storeUser

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [clientError, setClientError] = useState<string | null>(null)

  const changePassword = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      clear()
      window.location.assign('/login?passwordChanged=1')
    },
  })

  if (!user) return null

  const onChangePassword = (e: FormEvent) => {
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
    <div className="flex flex-col gap-4">
      <section className="card">
        <h2>Account</h2>
        <div className="mt-4 flex flex-col gap-2 text-sm">
          <p>
            <span className="text-muted-foreground">Name: </span>
            {user.firstName} {user.lastName}
          </p>
          <p>
            <span className="text-muted-foreground">Email: </span>
            {user.email}
          </p>
          <p>
            <span className="text-muted-foreground">Workspace: </span>
            {tenantSlug ?? '—'}
          </p>
          <p>
            <span className="text-muted-foreground">Role: </span>
            {user.role?.name ?? '—'}
          </p>
          <p>
            <span className="text-muted-foreground">Status: </span>
            {user.enabled ? 'Enabled' : 'Disabled'}
            {user.emailVerified ? ' · email verified' : ''}
          </p>
          <p>
            <span className="text-muted-foreground">Two-factor: </span>
            {user.twoFactorEnabled
              ? `Enabled (${METHOD_LABELS[user.twoFactorMethod ?? 'EMAIL']})`
              : user.twoFactorMethod
                ? 'Setup in progress'
                : 'Disabled'}
          </p>
        </div>
      </section>

      <section className="card">
        <h2>Change password</h2>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={onChangePassword}
          noValidate
        >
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
            className="btn btn-primary"
            disabled={changePassword.isPending}
          >
            {changePassword.isPending && <Loader2 className="spin" size={16} />}
            Update password
          </button>
        </form>
      </section>

      <TwoFactorSettings />
    </div>
  )
}
