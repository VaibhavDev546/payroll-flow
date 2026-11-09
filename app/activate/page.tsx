'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Building2, LockKeyhole } from 'lucide-react'
import { tenantRequest } from '@/lib/tenant-api'

export default function ActivatePage() {
  const [uid, setUid] = useState('')
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [activated, setActivated] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setUid(params.get('uid') ?? '')
    setToken(params.get('token') ?? '')
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!uid || !token) {
      setError('This activation link is incomplete. Request a new account invitation.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await tenantRequest('/auth/activate/', {
        method: 'POST',
        body: JSON.stringify({ uid, token, new_password: password }),
      }, false)
      setActivated(true)
    } catch (activationError) {
      setError(activationError instanceof Error ? activationError.message : 'Unable to activate this account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="tenant-login-page">
      <form className="tenant-login-card" onSubmit={submit}>
        <div className="tenant-login-brand"><div className="workspace-avatar"><Building2 size={17} /></div><div><strong>Northstar</strong><small>HR &amp; Payroll workspace</small></div></div>
        <div className="eyebrow">Email verification</div>
        <h1>{activated ? 'Workspace activated' : 'Set your password'}</h1>
        <p>{activated ? 'Your account is ready. Sign in to open your workspace.' : 'Choose a password to activate your tenant administrator account.'}</p>
        {error && <div className="tenant-api-error" role="alert">{error}</div>}
        {activated ? (
          <a className="primary-btn tenant-login-submit tenant-activate-link" href="/">Go to sign in</a>
        ) : (
          <>
            <label>Password<input type="password" autoComplete="new-password" minLength={12} value={password} onChange={event => setPassword(event.target.value)} required /></label>
            <label>Confirm password<input type="password" autoComplete="new-password" minLength={12} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} required /></label>
            <button className="primary-btn tenant-login-submit" disabled={submitting}><LockKeyhole size={15} />{submitting ? 'Activating…' : 'Activate account'}</button>
          </>
        )}
      </form>
    </main>
  )
}