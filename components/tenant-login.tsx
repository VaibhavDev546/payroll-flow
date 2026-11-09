'use client'

import { useState, type FormEvent } from 'react'
import { Building2, LockKeyhole, UserRound } from 'lucide-react'

export type TenantSignupDetails = {
  organizationName: string
  tenantSlug: string
  fullName: string
  email: string
}

type Props = {
  error: string
  onLogin: (tenant: string, email: string, password: string) => Promise<void>
  onSignup: (details: TenantSignupDetails) => Promise<void>
}

export function TenantLogin({ error, onLogin, onSignup }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [tenant, setTenant] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [signupSent, setSignupSent] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSignupSent(false)
    setSubmitting(true)
    try {
      if (mode === 'signup') {
        await onSignup({ organizationName, tenantSlug: tenant, fullName, email })
        setSignupSent(true)
      } else {
        await onLogin(tenant, email, password)
      }
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : 'Unable to continue.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="tenant-login-page">
      <form className="tenant-login-card" onSubmit={submit}>
        <div className="tenant-login-brand">
          <div className="workspace-avatar"><Building2 size={17} /></div>
          <div><strong>Northstar</strong><small>HR &amp; Payroll workspace</small></div>
        </div>
        <div className="tenant-auth-mode" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setSignupSent(false); setFormError('') }}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setSignupSent(false); setFormError('') }}>Create workspace</button>
        </div>
        <div className="eyebrow">{mode === 'login' ? 'Secure workspace access' : 'New organization'}</div>
        <h1>{mode === 'login' ? 'Sign in to your workspace' : 'Create your workspace'}</h1>
        <p>{mode === 'login' ? 'Use your tenant slug and account credentials.' : 'Set up your organization and tenant administrator account.'}</p>
        {(formError || error) && <div className="tenant-api-error" role="alert">{formError || error}</div>}

        {signupSent ? (
          <div className="tenant-signup-success" role="status">
            <strong>Check your email</strong>
            <p>We sent an activation link to {email}. Use it to set your password and activate your workspace.</p>
            <button type="button" className="primary-btn tenant-login-submit" onClick={() => { setMode('login'); setSignupSent(false) }}>Back to sign in</button>
          </div>
        ) : mode === 'signup' ? (
          <div className="signup-grid">
            <label>Organization name
              <input value={organizationName} onChange={event => setOrganizationName(event.target.value)} autoComplete="organization" placeholder="Your company" maxLength={150} required />
            </label>
            <label>Workspace slug
              <input value={tenant} onChange={event => setTenant(event.target.value)} autoComplete="organization" placeholder="your-company" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens." autoCapitalize="none" required />
            </label>
            <label>Administrator name
              <input value={fullName} onChange={event => setFullName(event.target.value)} autoComplete="name" placeholder="Full name" maxLength={150} required />
            </label>
            <label>Email address
              <input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" required />
            </label>
          </div>
        ) : (
          <>
            <label>Workspace slug
              <input value={tenant} onChange={event => setTenant(event.target.value)} autoComplete="organization" placeholder="your-company" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens." autoCapitalize="none" required />
            </label>
            <label>Email address
              <input type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" required />
            </label>
            <label>Password
              <input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} required />
            </label>
          </>
        )}

        <button className="primary-btn tenant-login-submit" disabled={submitting}>
          {mode === 'login' ? <LockKeyhole size={15} /> : <UserRound size={15} />}
          {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create workspace'}
        </button>
        <p className="tenant-auth-switch">{mode === 'login' ? 'New to the platform?' : 'Already have a workspace?'} <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setFormError('') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
        <a className="admin-panel-link" href={process.env.NEXT_PUBLIC_ADMIN_APP_URL ?? 'http://localhost:3001'}>Open Super Admin panel</a>
      </form>
    </main>
  )
}