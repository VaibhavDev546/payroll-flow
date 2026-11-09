'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  BarChart3, Bell, Building2, Check, ChevronDown, ChevronRight, Clock3, FileText, Home,
  LayoutDashboard, LogOut, Menu, Palmtree, Search, Settings, ShieldCheck, UserRound,
  Users, WalletCards, X,
} from 'lucide-react'
import { TenantLogin, type TenantSignupDetails } from '@/components/tenant-login'
import { ApiError, apiBaseUrl, getTenantUser, tenantLogin, tenantLogout, tenantRequest, type TenantUser } from '@/lib/tenant-api'
import { initialEmployees, type Employee } from '@/components/tenant-shared'

export const nav = [
  { id: 'dashboard', label: 'Dashboard', href: '/', icon: LayoutDashboard, group: 'Overview' },
  { id: 'employees', label: 'Employees', href: '/employees', icon: Users, group: 'People' },
  { id: 'departments', label: 'Departments', href: '/departments', icon: Building2, group: 'People' },
  { id: 'attendance', label: 'Attendance', href: '/attendance', icon: Clock3, group: 'People' },
  { id: 'leave', label: 'Leave management', href: '/leave', icon: Palmtree, group: 'People' },
  { id: 'payroll', label: 'Payroll', href: '/payroll', icon: WalletCards, group: 'Finance' },
  { id: 'payslips', label: 'Payslips', href: '/payslips', icon: FileText, group: 'Finance' },
  { id: 'reports', label: 'Reports & analytics', href: '/reports', icon: BarChart3, group: 'Workspace' },
  { id: 'settings', label: 'Settings', href: '/settings', icon: Settings, group: 'Workspace' },
]
const navGroups = ['Overview', 'People', 'Finance', 'Workspace']

const ADMIN_APP_URL = process.env.NEXT_PUBLIC_ADMIN_APP_URL ?? 'http://localhost:3001'

type TenantWorkspaceValue = {
  user: TenantUser | null
  signOut: () => Promise<void>
  notify: (message: string) => void
  query: string
  setQuery: (value: string) => void
  employees: Employee[]
  setEmployees: Dispatch<SetStateAction<Employee[]>>
}

const TenantWorkspaceContext = createContext<TenantWorkspaceValue | null>(null)

export function useTenantWorkspace() {
  const context = useContext(TenantWorkspaceContext)
  if (!context) throw new Error('useTenantWorkspace must be used within TenantShell.')
  return context
}

export function TenantShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [query, setQuery] = useState('')
  const [sidebar, setSidebar] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [authStatus, setAuthStatus] = useState<'checking' | 'signed-out' | 'signed-in'>('checking')
  const [tenantUser, setTenantUser] = useState<TenantUser | null>(null)
  const [authError, setAuthError] = useState('')

  useEffect(() => { const saved = localStorage.getItem('northstar-employees'); if (saved) setEmployees(JSON.parse(saved) as Employee[]) }, [])
  useEffect(() => { localStorage.setItem('northstar-employees', JSON.stringify(employees)) }, [employees])
  useEffect(() => {
    let active = true
    getTenantUser().then(user => {
      if (!active) return
      setTenantUser(user)
      setAuthStatus('signed-in')
    }).catch(error => {
      if (!active) return
      if (!(error instanceof ApiError && error.status === 401)) {
        setAuthError(error instanceof Error ? error.message : `Could not connect to ${apiBaseUrl}.`)
      }
      setAuthStatus('signed-out')
    })
    return () => { active = false }
  }, [])

  const signIn = async (slug: string, email: string, password: string) => {
    setAuthError('')
    await tenantLogin(slug, email, password)
    const user = await getTenantUser()
    setTenantUser(user)
    setAuthStatus('signed-in')
  }
  const signUp = async (details: TenantSignupDetails) => {
    await tenantRequest('/auth/signup/', {
      method: 'POST',
      body: JSON.stringify({
        organization_name: details.organizationName,
        tenant_slug: details.tenantSlug,
        full_name: details.fullName,
        email: details.email,
      }),
    }, false)
  }
  const signOut = async () => {
    try {
      await tenantLogout()
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'The backend could not end the session.')
    } finally {
      setTenantUser(null)
      setAuthStatus('signed-out')
    }
  }

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }

  if (authStatus === 'checking') return <main className="tenant-login-page"><p>Connecting to the backend…</p></main>
  if (authStatus === 'signed-out') return <TenantLogin error={authError} onLogin={signIn} onSignup={signUp} />

  const pageTitle = nav.find(item => item.href === pathname)?.label ?? 'Dashboard'

  return <TenantWorkspaceContext.Provider value={{ user: tenantUser, signOut, notify, query, setQuery, employees, setEmployees }}>
    <div className="app-shell">
      <aside className={`sidebar ${sidebar ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark">N</div><span>northstar<span className="brand-dot">.</span></span><button className="mobile-close" onClick={() => setSidebar(false)}><X /></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">{(tenantUser?.tenant.name ?? 'WS').slice(0, 2).toUpperCase()}</div><div><b>{tenantUser?.tenant.name ?? 'Workspace'}</b><small>{tenantUser?.role ?? 'Tenant member'}</small></div><ChevronDown /></div>
        {navGroups.map(group => <div className="nav-group" key={group}><small className="nav-label">{group}</small>{nav.filter(n => n.group === group).map(item => { const Icon = item.icon; return <Link key={item.id} href={item.href} className={`nav-item ${pathname === item.href ? 'active' : ''}`} onClick={() => setSidebar(false)}><Icon />{item.label}{item.id === 'leave' && <span className="nav-count">4</span>}</Link> })}</div>)}
        <div className="sidebar-bottom"><a className="nav-item admin-panel-link" href={ADMIN_APP_URL} target="_blank" rel="noreferrer"><ShieldCheck />Super Admin panel<ChevronRight /></a><div className="help-card"><ShieldCheck /><div><b>Need help?</b><small>Visit our help center</small></div><ChevronRight /></div><button className="nav-item"><Settings />Workspace settings</button></div>
      </aside>
      <div className="main-area">
        <header className="topbar"><button className="mobile-menu" onClick={() => setSidebar(true)}><Menu /></button><div className="global-search"><Search /><input placeholder="Search anything..." value={query} onChange={event => setQuery(event.target.value)} /><kbd>⌘ K</kbd></div><div className="top-actions"><button className="icon-btn"><Bell /><i /></button><div className="profile-wrap"><button className="profile" onClick={() => setProfileOpen(!profileOpen)}><div className="avatar avatar-coral">{(tenantUser?.full_name || tenantUser?.email || 'U').slice(0, 1).toUpperCase()}</div><div><b>{tenantUser?.full_name || tenantUser?.email}</b><small>{tenantUser?.tenant.name}</small></div><ChevronDown /></button>{profileOpen && <div className="profile-menu"><button onClick={() => notify('Profile settings opened')}><UserRound /> My profile</button><button onClick={() => void signOut()}><LogOut /> Sign out</button></div>}</div></div></header>
        <main className="content"><div className="breadcrumbs"><Home /> <span>/</span> {pageTitle}</div>{children}</main>
      </div>
      {toast && <div className="toast"><Check />{toast}</div>}
    </div>
  </TenantWorkspaceContext.Provider>
}
