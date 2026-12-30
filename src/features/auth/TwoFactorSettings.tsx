import { useState } from 'react'
import type { FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'

import { authApi } from './api'
import type { TwoFactorMethod, TwoFactorSetupResponse } from './api'
import { authErrorMessage } from './errors'
import { useMe } from './hooks'
import { useAuthStore } from './store'

type Flow = 'choose' | TwoFactorMethod

const METHOD_LABELS: Record<TwoFactorMethod, string> = {
  EMAIL: 'Email code',
  GOOGLE_AUTHENTICATOR: 'Authenticator app',
}

export default function TwoFactorSettings() {
  const queryClient = useQueryClient()
  const storeUser = useAuthStore((s) => s.user)
  const { data: me } = useMe()
  const user = me ?? storeUser

  const [activeFlow, setActiveFlow] = useState<Flow | null>(null)
  const [setup, setSetup] = useState<TwoFactorSetupResponse | null>(null)
  const [code, setCode] = useState('')
  const [disablePassword, setDisablePassword] = useState('')
  const [info, setInfo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!user) return null

  const pendingMethod = user.twoFactorEnabled ? null : user.twoFactorMethod
  const flow: Flow = user.twoFactorEnabled
    ? 'choose'
    : (activeFlow ?? pendingMethod ?? 'choose')

  const refreshMe = () =>
    queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })

  const startEmail = async () => {
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      await authApi.setupTwoFactor('EMAIL')
      await authApi.requestTwoFactorEnrollmentCode()
      setActiveFlow('EMAIL')
      setCode('')
      setInfo('Code sent — check your email.')
      await refreshMe()
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const startGoogle = async () => {
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      const res = await authApi.setupTwoFactor('GOOGLE_AUTHENTICATOR')
      setSetup(res)
      setActiveFlow('GOOGLE_AUTHENTICATOR')
      setCode('')
      await refreshMe()
    } catch (e) {
      setError(authErrorMessage(e))
      setSetup(null)
    } finally {
      setBusy(false)
    }
  }

  const resendEmailCode = async () => {
    setBusy(true)
    setError(null)
    try {
      await authApi.requestTwoFactorEnrollmentCode()
      setInfo('Code sent — check your email.')
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      await authApi.verifyTwoFactorEnrollment(code.trim())
      setCode('')
      setSetup(null)
      setActiveFlow(null)
      setInfo('Two-factor authentication enabled.')
      await refreshMe()
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const disable = async (e: FormEvent) => {
    e.preventDefault()
    if (!disablePassword) return
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      await authApi.disableTwoFactor(disablePassword)
      setDisablePassword('')
      setInfo('Two-factor authentication disabled.')
      await refreshMe()
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h2>Two-factor authentication</h2>
      <p>
        {user.twoFactorEnabled
          ? `Enabled via ${METHOD_LABELS[user.twoFactorMethod ?? 'EMAIL']}.`
          : pendingMethod
            ? 'Setup in progress — finish verifying to turn it on.'
            : 'Add a second step at sign-in for extra account protection.'}
      </p>

      {info && <p className="form-success">{info}</p>}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}

      {user.twoFactorEnabled ? (
        <form className="mt-4 flex flex-col gap-3" onSubmit={disable} noValidate>
          <label className="field">
            <span className="field-label">Confirm your password to disable</span>
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              required
            />
          </label>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={busy || !disablePassword}
          >
            {busy && <Loader2 className="spin" size={16} />}
            Disable two-factor
          </button>
        </form>
      ) : flow === 'choose' ? (
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={startEmail}
            disabled={busy}
          >
            {busy && <Loader2 className="spin" size={16} />}
            Use email code
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={startGoogle}
            disabled={busy}
          >
            {busy && <Loader2 className="spin" size={16} />}
            Use authenticator app
          </button>
        </div>
      ) : (
        <form className="mt-4 flex flex-col gap-3" onSubmit={verify} noValidate>
          {flow === 'EMAIL' && (
            <button
              type="button"
              className="link-btn"
              onClick={resendEmailCode}
              disabled={busy}
            >
              {info?.startsWith('Code sent') ? 'Resend code' : 'Send code'}
            </button>
          )}

          {flow === 'GOOGLE_AUTHENTICATOR' && (
            <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
              {setup?.secret ? (
                <>
                  <p className="text-muted-foreground">
                    Add this secret to your authenticator app:
                  </p>
                  <p className="mt-1 font-mono text-foreground">{setup.secret}</p>
                  {setup.otpAuthUri && (
                    <p className="mt-2 break-all font-mono text-xs text-muted-foreground">
                      {setup.otpAuthUri}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-muted-foreground">
                    Restart setup to get a new secret, or enter a code if you
                    still have it.
                  </p>
                  <button
                    type="button"
                    className="link-btn mt-2"
                    onClick={startGoogle}
                    disabled={busy}
                  >
                    Restart authenticator setup
                  </button>
                </>
              )}
            </div>
          )}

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
            type="submit"
            className="btn btn-primary"
            disabled={busy || code.length !== 6}
          >
            {busy && <Loader2 className="spin" size={16} />}
            Verify and enable
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setActiveFlow('choose')
              setSetup(null)
              setCode('')
              setInfo(null)
              setError(null)
            }}
            disabled={busy}
          >
            Choose a different method
          </button>
        </form>
      )}
    </section>
  )
}
