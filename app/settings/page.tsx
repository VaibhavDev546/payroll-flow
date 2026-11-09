'use client'

import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'
import { ModuleHeader } from '@/components/tenant-shared'

function Settings() {
  const { notify } = useTenantWorkspace()
  return <><ModuleHeader title="Settings" sub="Configure your workspace preferences and policies." /><div className="settings-layout"><div className="settings-nav">{['Company profile', 'Branches & locations', 'Working days', 'Holiday calendar', 'Leave policies', 'Salary components', 'Payroll settings', 'Notifications', 'Roles & permissions'].map((s, i) => <button className={i === 0 ? 'active' : ''} key={s}>{s}</button>)}</div><div className="card settings-card"><h3>Company profile</h3><p>Update your company information and branding.</p><label>Company name<input defaultValue="Northstar Labs Pvt. Ltd." /></label><div className="form-grid"><label>Industry<input defaultValue="Technology" /></label><label>Company email<input defaultValue="hello@northstar.io" /></label></div><label>Registered address<textarea defaultValue="14th Floor, Orion Business Park, Bengaluru, Karnataka 560001" /></label><button className="primary-btn" onClick={() => notify('Company settings saved')}>Save changes</button></div></div></>
}

export default function SettingsPage() {
  return <TenantShell><Settings /></TenantShell>
}
