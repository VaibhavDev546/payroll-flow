'use client'

import { Activity, ArrowUpRight, ChevronRight, CircleDollarSign, Palmtree, Users } from 'lucide-react'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'
import { ModuleHeader } from '@/components/tenant-shared'

function Reports() {
  const { notify } = useTenantWorkspace()
  return <><ModuleHeader title="Reports & analytics" sub="Understand your people costs and workforce trends." action="Export report" onAction={() => notify('Report exported as CSV')} /><div className="report-grid">{[['Headcount report', 'Employee growth, joiners and exits', '248', '+12.5%', 'Users', 'blue'], ['Attendance report', 'Absence and punctuality overview', '93.2%', '+2.1%', 'Activity', 'green'], ['Leave utilization', 'Leave usage by team and policy', '68.4%', '-4.8%', 'Palmtree', 'orange'], ['Payroll summary', 'Monthly salary and deductions', '₹38.4L', '+6.8%', 'CircleDollarSign', 'purple']].map(r => <div className="card report-card" key={r[0]}><div className={`report-icon ${r[5]}`}>{r[4] === 'Users' ? <Users /> : r[4] === 'Activity' ? <Activity /> : r[4] === 'Palmtree' ? <Palmtree /> : <CircleDollarSign />}</div><h3>{r[0]}</h3><p>{r[1]}</p><strong>{r[2]}</strong><span className="positive"><ArrowUpRight />{r[3]} vs last month</span><button onClick={() => notify(`${r[0]} opened`)}>View report <ChevronRight /></button></div>)}</div></>
}

export default function ReportsPage() {
  return <TenantShell><Reports /></TenantShell>
}
