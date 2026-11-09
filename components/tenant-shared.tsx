'use client'

import { ArrowDownRight, ArrowUpRight, Building2, Plus } from 'lucide-react'

export type Employee = {
  id: string
  name: string
  role: string
  dept: string
  email: string
  phone: string
  joined: string
  status: string
  salary: number
  initials: string
  color: string
}

export const initialEmployees: Employee[] = [
  { id: 'EMP-1024', name: 'Aarav Mehta', role: 'Senior Product Designer', dept: 'Design', email: 'aarav.mehta@northstar.io', phone: '+91 98765 43210', joined: '12 Jan 2022', status: 'Active', salary: 125000, initials: 'AM', color: 'coral' },
  { id: 'EMP-1025', name: 'Ishita Sharma', role: 'Engineering Manager', dept: 'Engineering', email: 'ishita.sharma@northstar.io', phone: '+91 98123 45678', joined: '03 Mar 2021', status: 'Active', salary: 185000, initials: 'IS', color: 'lavender' },
  { id: 'EMP-1026', name: 'Rohan Verma', role: 'Marketing Specialist', dept: 'Marketing', email: 'rohan.verma@northstar.io', phone: '+91 99887 66554', joined: '21 Aug 2023', status: 'On leave', salary: 82000, initials: 'RV', color: 'mint' },
  { id: 'EMP-1027', name: 'Neha Kapoor', role: 'People Operations Lead', dept: 'People', email: 'neha.kapoor@northstar.io', phone: '+91 97654 32109', joined: '17 Jun 2020', status: 'Active', salary: 145000, initials: 'NK', color: 'peach' },
  { id: 'EMP-1028', name: 'Vikram Singh', role: 'Frontend Developer', dept: 'Engineering', email: 'vikram.singh@northstar.io', phone: '+91 98989 12345', joined: '09 Nov 2022', status: 'Active', salary: 110000, initials: 'VS', color: 'sky' },
  { id: 'EMP-1029', name: 'Ananya Rao', role: 'Finance Analyst', dept: 'Finance', email: 'ananya.rao@northstar.io', phone: '+91 98712 34456', joined: '28 Feb 2024', status: 'Probation', salary: 76000, initials: 'AR', color: 'rose' },
]

export const fmt = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function PageHead({ eyebrow, title, description, action, onAction }: { eyebrow?: string, title: string, description?: string, action?: string, onAction?: () => void }) { return <div className="page-head"><div><div className="eyebrow">{eyebrow || 'Workspace'}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <button className="primary-btn" onClick={onAction}><Plus />{action}</button>}</div> }
export function Stat({ label, value, change, icon: Icon, tone }: { label: string, value: string, change?: string, icon: typeof Building2, tone: string }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small className={change?.startsWith('-') ? 'negative' : 'positive'}>{change?.startsWith('-') ? <ArrowDownRight /> : <ArrowUpRight />}{change} <em>vs last month</em></small></div></div> }
export function ModuleHeader({ title, sub, action, onAction }: { title: string, sub?: string, action?: string, onAction?: () => void }) { return <PageHead eyebrow="Workspace" title={title} description={sub} action={action} onAction={onAction} /> }
