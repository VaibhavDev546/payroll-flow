'use client'

import { useState } from 'react'
import { Check, ChevronDown, Clock3, Palmtree, X } from 'lucide-react'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'
import { Modal } from '@/components/tenant-modals'
import { ModuleHeader, Stat } from '@/components/tenant-shared'

function Leave() {
  const { notify } = useTenantWorkspace()
  const [applyOpen, setApplyOpen] = useState(false)
  return <><ModuleHeader title="Leave management" sub="Review requests and manage leave balances." action="Apply for leave" onAction={() => setApplyOpen(true)} /><div className="stats-grid leave-stats"><Stat label="Available leave" value="1,842 days" change="+2.4%" icon={Palmtree} tone="green" /><Stat label="Pending requests" value="4" change="-12.5%" icon={Clock3} tone="orange" /><Stat label="Approved this month" value="28" change="+8.1%" icon={Check} tone="blue" /></div><div className="card"><div className="card-head"><div><h3>Pending requests</h3><p>Review and take action on leave requests.</p></div><button className="select-btn">All statuses <ChevronDown /></button></div><div className="request-list">{[['Rohan Verma', 'RV', 'Annual leave', '24 Jun – 28 Jun', '5 days', 'mint'], ['Ananya Rao', 'AR', 'Sick leave', '26 Jun – 27 Jun', '2 days', 'rose'], ['Vikram Singh', 'VS', 'Work from home', '01 Jul – 01 Jul', '1 day', 'sky']].map(r => <div className="request" key={r[0]}><div className={`avatar avatar-${r[5]}`}>{r[1]}</div><div className="request-name"><b>{r[0]}</b><small>{r[2]} · {r[3]}</small></div><span>{r[4]}</span><div className="request-actions"><button className="approve" onClick={() => notify(`Leave approved for ${r[0]}`)}><Check /> Approve</button><button className="reject" onClick={() => notify(`Leave rejected for ${r[0]}`)}><X /></button></div></div>)}</div></div>{applyOpen && <Modal type="leave" onClose={() => setApplyOpen(false)} onSave={(message) => { setApplyOpen(false); notify(message) }} />}</>
}

export default function LeavePage() {
  return <TenantShell><Leave /></TenantShell>
}
