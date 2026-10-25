'use client'

import { FormEvent, useEffect, useState } from 'react'
import { ArrowRight, Building2, Check, KeyRound, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const companyTypes = ['Startup', 'Small business', 'Enterprise', 'Non-profit', 'Agency', 'Other']

type Mode = 'login' | 'register' | 'forgot' | 'otp'

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const supabase = typeof window === 'undefined' ? null : createClient()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => listener.subscription.unsubscribe()
  }, [supabase])
  if (loading) return <div className="auth-loading"><div className="brand-mark">N</div></div>
  return user ? <>{children}</> : <AuthForm onAuthenticated={setUser} />
}

function AuthForm({ onAuthenticated }: { onAuthenticated: (user: any) => void }) {
  const supabase = createClient()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyType, setCompanyType] = useState(companyTypes[0])
  const [companyName, setCompanyName] = useState('')
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const redirectUrl = () => process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true)
    try {
      if (mode === 'register') {
        if (!companyName.trim()) throw new Error('Enter your company name.')
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectUrl(), data: { company_type: companyType, company_name: companyName.trim() } } })
        if (error) throw error
        if (data.user && data.session) onAuthenticated(data.user)
        else setMessage('Check your email to confirm your account, then log in.')
      } else if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        onAuthenticated(data.user)
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl() })
        if (error) throw error
        setMode('otp'); setMessage('We sent a verification code to your email.')
      } else {
        const { data, error } = await supabase.auth.verifyOtp({ email, token: otp, type: 'recovery' })
        if (error) throw error
        onAuthenticated(data.user)
      }
    } catch (err: any) { setError(err.message?.includes('Invalid') ? 'Invalid email or password.' : err.message || 'Something went wrong.') } finally { setBusy(false) }
  }
  const isRegister = mode === 'register'
  return <main className="auth-page"><section className="auth-visual"><div><div className="auth-logo"><div className="brand-mark">N</div><span>northstar<span className="brand-dot">.</span></span></div><div className="auth-visual-copy"><span className="eyebrow">People-first operations</span><h1>Build a better workplace, one day at a time.</h1><p>Everything your team needs to manage people, payroll and progress in one calm workspace.</p></div><div className="auth-trust"><ShieldCheck /><span>Secure workspace with Supabase authentication</span></div></div></section><section className="auth-panel"><div className="auth-card"><div className="auth-heading"><span className="eyebrow">{isRegister ? 'Get started' : mode === 'forgot' || mode === 'otp' ? 'Account recovery' : 'Welcome back'}</span><h2>{isRegister ? 'Create your workspace' : mode === 'forgot' || mode === 'otp' ? 'Reset your password' : 'Sign in to Northstar'}</h2><p>{isRegister ? 'Set up your company profile to get started.' : mode === 'forgot' || mode === 'otp' ? 'We’ll help you get back into your workspace.' : 'Enter your details to continue to your workspace.'}</p></div><form onSubmit={submit}>{isRegister && <><label>Company or business type<select value={companyType} onChange={e => setCompanyType(e.target.value)}>{companyTypes.map(type => <option key={type}>{type}</option>)}</select></label><label>Company name<div className="auth-input"><Building2 /><input required value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Acme Inc." /></div></label></>}{mode !== 'otp' && <label>Email address<div className="auth-input"><Mail /><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" /></div></label>}{(mode === 'login' || isRegister) && <label>Password<div className="auth-input"><LockKeyhole /><input required minLength={8} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></div></label>}{mode === 'otp' && <label>Verification code<div className="auth-input"><KeyRound /><input required inputMode="numeric" value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 6-digit code" /></div></label>}{error && <p className="auth-error">{error}</p>}{message && <p className="auth-message"><Check />{message}</p>}<button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create workspace' : mode === 'forgot' ? 'Send verification code' : mode === 'otp' ? 'Verify code' : 'Sign in'}<ArrowRight /></button></form>{mode === 'login' && <button className="auth-link auth-forgot" onClick={() => { setMode('forgot'); setMessage('') }}>Forgot password?</button>}{mode === 'forgot' && <button className="auth-link" onClick={() => setMode('login')}>Back to sign in</button>}{mode === 'otp' && <button className="auth-link" onClick={() => setMode('forgot')}>Resend code</button>}{(mode === 'login' || isRegister) && <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Northstar?'} <button className="auth-link" onClick={() => setMode(isRegister ? 'login' : 'register')}>{isRegister ? 'Sign in' : 'Create an account'}</button></p>}</div></section></main>
}
