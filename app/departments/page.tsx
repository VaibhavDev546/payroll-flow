'use client'

import { Building2, ChevronRight, MoreHorizontal } from 'lucide-react'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'
import { ModuleHeader } from '@/components/tenant-shared'

function Departments() {
  const { notify } = useTenantWorkspace()
  const depts = [['Engineering', '58 employees', '12% of payroll', 'lavender'], ['Design', '34 employees', '8% of payroll', 'coral'], ['Marketing', '28 employees', '6% of payroll', 'mint'], ['People & Culture', '16 employees', '5% of payroll', 'peach'], ['Finance', '12 employees', '4% of payroll', 'sky']]
  return <><ModuleHeader title="Departments & designations" sub="Organize teams and reporting structures." action="Add department" onAction={() => notify('Department creation form opened')} /><div className="dept-grid">{depts.map(d => <div className="card dept-card" key={d[0]}><div className={`dept-icon avatar-${d[3]}`}><Building2 /></div><div className="dept-main"><h3>{d[0]}</h3><p>{d[1]}</p></div><MoreHorizontal /><div className="dept-foot"><span>{d[2]}</span><button onClick={() => notify(`${d[0]} details opened`)}>Manage <ChevronRight /></button></div></div>)}</div></>
}

export default function DepartmentsPage() {
  return <TenantShell><Departments /></TenantShell>
}
