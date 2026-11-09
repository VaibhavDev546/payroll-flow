'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Download, MoreHorizontal, Search, SlidersHorizontal } from 'lucide-react'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'
import { EmployeeDrawer, Modal } from '@/components/tenant-modals'
import { PageHead, fmt, type Employee } from '@/components/tenant-shared'

function Employees() {
  const { employees, setEmployees, query, setQuery, notify } = useTenantWorkspace()
  const [filter, setFilter] = useState('All employees')
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const filtered = employees.filter(e => `${e.name} ${e.role} ${e.dept}`.toLowerCase().includes(query.toLowerCase()))

  return <>
    <PageHead eyebrow="People" title="Employees" description="Manage your people, teams and employee records." action="Add employee" onAction={() => setModalOpen(true)} />
    <div className="toolbar"><div className="table-search"><Search /><input placeholder="Search employees..." value={query} onChange={e => setQuery(e.target.value)} /></div><button className="filter-btn"><SlidersHorizontal /> Filters <span>2</span></button><button className="filter-btn"><Download /> Export</button></div>
    <div className="tabs"><button className={filter === 'All employees' ? 'active' : ''} onClick={() => setFilter('All employees')}>All employees <span>248</span></button><button className={filter === 'Active' ? 'active' : ''} onClick={() => setFilter('Active')}>Active <span>231</span></button><button className={filter === 'On leave' ? 'active' : ''} onClick={() => setFilter('On leave')}>On leave <span>17</span></button></div>
    <div className="card table-card"><table><thead><tr><th>Employee</th><th>Department</th><th>Joined date</th><th>Status</th><th>Salary</th><th /></tr></thead><tbody>{filtered.filter((e) => filter === 'All employees' || e.status === filter).map((e) => <tr key={e.id}><td><button className="person-cell" onClick={() => setSelectedEmployee(e)}><div className={`avatar avatar-${e.color}`}>{e.initials}</div><div><b>{e.name}</b><small>{e.role}</small></div></button></td><td>{e.dept}</td><td>{e.joined}</td><td><span className={`status ${e.status === 'Active' ? 'status-green' : e.status === 'On leave' ? 'status-orange' : 'status-blue'}`}><i />{e.status}</span></td><td>{fmt(e.salary)}</td><td><button className="more-btn"><MoreHorizontal /></button></td></tr>)}</tbody></table><div className="table-footer"><span>Showing {filtered.length} of 248 employees</span><div><button><ChevronLeft /></button><b>1</b><button><ChevronRight /></button></div></div></div>
    {selectedEmployee && <EmployeeDrawer employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} onNotify={notify} />}
    {modalOpen && <Modal type="employee" onClose={() => setModalOpen(false)} onAdd={(employee) => { setEmployees([...employees, employee]); setModalOpen(false); notify('Employee added successfully') }} />}
  </>
}

export default function EmployeesPage() {
  return <TenantShell><Employees /></TenantShell>
}
