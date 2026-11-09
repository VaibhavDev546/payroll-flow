'use client'

import { CalendarDays, ChevronDown, MoreHorizontal, SlidersHorizontal } from 'lucide-react'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'
import { ModuleHeader } from '@/components/tenant-shared'

function Attendance() {
  const { notify } = useTenantWorkspace()
  const rows = [['Aarav Mehta', 'AM', '09:12 AM', '06:34 PM', 'Present', 'coral'], ['Ishita Sharma', 'IS', '08:58 AM', '06:12 PM', 'Present', 'lavender'], ['Rohan Verma', 'RV', '—', '—', 'On leave', 'mint'], ['Neha Kapoor', 'NK', '09:31 AM', '—', 'Late', 'peach'], ['Vikram Singh', 'VS', '09:05 AM', '06:21 PM', 'Present', 'sky']]
  return <><ModuleHeader title="Attendance" sub="Track daily attendance, shifts and corrections." action="Mark attendance" onAction={() => notify('Attendance marking mode enabled')} /><div className="summary-strip"><div><span>Present</span><b>231</b></div><div><span>Late arrivals</span><b>12</b></div><div><span>Work from home</span><b>18</b></div><div><span>Corrections pending</span><b>7</b></div></div><div className="toolbar"><button className="date-btn"><CalendarDays /> Monday, 24 June 2024 <ChevronDown /></button><button className="filter-btn" onClick={() => notify('Attendance filters opened')}><SlidersHorizontal /> Filters</button></div><div className="card table-card"><table><thead><tr><th>Employee</th><th>Check in</th><th>Check out</th><th>Work hours</th><th>Status</th><th /></tr></thead><tbody>{rows.map(r => <tr key={r[0]}><td><div className="person-cell"><div className={`avatar avatar-${r[5]}`}>{r[1]}</div><b>{r[0]}</b></div></td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4] === 'On leave' ? '—' : '8h 12m'}</td><td><span className={`status ${r[4] === 'Present' ? 'status-green' : r[4] === 'Late' ? 'status-orange' : 'status-blue'}`}><i />{r[4]}</span></td><td><MoreHorizontal /></td></tr>)}</tbody></table></div></>
}

export default function AttendancePage() {
  return <TenantShell><Attendance /></TenantShell>
}
