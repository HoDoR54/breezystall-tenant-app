import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'

import { authApi } from './api'
import { authErrorMessage } from './errors'

export default function ForgotPasswordPage() {
  const [tenantSlug, setTenantSlug] = useState('')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const mutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => setSent(true),
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    mutation.mutate({
      tenantSlug: tenantSlug.trim(),
      email: email.trim(),
    })
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <div className="auth-head">
          <img src="/logo.png" alt="BreezyStall logo" className="auth-logo" />
          <h1 className="auth-title">
            Reset <em>password</em>
          </h1>
          <p className="auth-subtitle">
            Enter your workspace and email — we&apos;ll send a reset link if the
            account exists.
          </p>
        </div>

        {sent ? (
          <>
            <p className="form-success">
              If an account exists for that email, a reset link is on its way.
            </p>
            <Link className="link-btn" to="/login">
              Back to sign in
            </Link>
          </>
        ) : (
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

            {mutation.error && (
              <p role="alert" className="form-error">
                {authErrorMessage(mutation.error)}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={mutation.isPending}
            >
              {mutation.isPending && <Loader2 className="spin" size={16} />}
              Send reset link
            </button>

            <Link className="link-btn" to="/login">
              Back to sign in
            </Link>
          </>
        )}
      </form>
    </div>
  )
}
