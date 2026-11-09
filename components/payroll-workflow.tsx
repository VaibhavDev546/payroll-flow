'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Check, ChevronRight, Play, Plus, RefreshCw, Send, X } from 'lucide-react'
import { getTenantList, tenantRequest, type TenantUser } from '@/lib/tenant-api'

type PayrollRun = {
  id: string
  year: number
  month: number
  status: 'draft' | 'calculated' | 'in_review' | 'approved' | 'finalized'
  payment_status: string
  employee_count: number
  total_gross: string
  total_deductions: string
  total_net: string
  issue_count: number
}

type Payslip = {
  id: string
  employee_name: string
  employee_code: string
  year: number
  month: number
  gross_earnings: string
  total_deductions: string
  net_pay: string
  payment_status: string
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const money = (amount: string | number, currency: string) => new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: /^[A-Z]{3}$/.test(currency) ? currency : 'INR',
  maximumFractionDigits: 2,
}).format(Number(amount) || 0)

export function PayrollWorkflow({ tenant, permissions }: { tenant: TenantUser['tenant']; permissions: string[] }) {
  const now = new Date()
  const [runs, setRuns] = useState<PayrollRun[]>([])
  const [payslips, setPayslips] = useState<Payslip[]>([])
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadPayroll = useCallback(async () => {
    setLoading(true)
    setError('')
    const [runResult, payslipResult] = await Promise.allSettled([
      getTenantList<PayrollRun>('/payroll-runs/'),
      getTenantList<Payslip>('/payslips/'),
    ])
    const errors: string[] = []
    if (runResult.status === 'fulfilled') setRuns(runResult.value.results)
    else errors.push(runResult.reason instanceof Error ? runResult.reason.message : 'Unable to load payroll runs.')
    if (payslipResult.status === 'fulfilled') setPayslips(payslipResult.value.results)
    else errors.push(payslipResult.reason instanceof Error ? payslipResult.reason.message : 'Unable to load payslips.')
    setError(errors.join(' '))
    setLoading(false)
  }, [])

  useEffect(() => {
    void loadPayroll()
  }, [loadPayroll])

  async function createRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setWorking('create')
    setError('')
    setNotice('')
    try {
      await tenantRequest<PayrollRun>('/payroll-runs/', {
        method: 'POST',
        body: JSON.stringify({ year, month }),
      })
      setNotice(`${monthNames[month - 1]} ${year} payroll run created.`)
      await loadPayroll()
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Unable to create payroll run.')
    } finally {
      setWorking('')
    }
  }

  async function runAction(run: PayrollRun, action: string) {
    setWorking(`${run.id}:${action}`)
    setError('')
    setNotice('')
    try {
      await tenantRequest<PayrollRun>(`/payroll-runs/${run.id}/${action}/`, { method: 'POST', body: '{}' })
      setNotice(`Payroll ${action.replaceAll('_', ' ')} completed.`)
      await loadPayroll()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : `Unable to ${action} payroll.`)
    } finally {
      setWorking('')
    }
  }

  function actionsFor(run: PayrollRun) {
    if (run.status === 'draft' && hasPermission('payroll.runs.create')) return [{ action: 'calculate', label: 'Calculate', icon: Play }]
    if (run.status === 'calculated' && hasPermission('payroll.runs.create')) return [{ action: 'submit', label: 'Submit for review', icon: Send }]
    if (run.status === 'in_review' && hasPermission('payroll.runs.approve')) return [
      { action: 'approve', label: 'Approve', icon: Check },
      { action: 'reject', label: 'Reject', icon: X },
    ]
    if (run.status === 'approved' && hasPermission('payroll.runs.finalize')) return [{ action: 'finalize', label: 'Finalize', icon: Check }]
    return []
  }

  function hasPermission(required: string) {
    return permissions.includes('*') || permissions.includes(required) ||
      permissions.includes(`${required.split('.')[0]}.*`)
  }

  return (
    <section className="payroll-workflow">
      <div className="payroll-workflow-heading">
        <div><div className="eyebrow">Connected payroll</div><h2>Payroll runs</h2><p>{tenant.name} · Live records from your backend</p></div>
        <button className="payroll-refresh" onClick={() => void loadPayroll()} disabled={loading}><RefreshCw size={15} />Refresh</button>
      </div>
      {error && <div className="tenant-api-error" role="alert">{error}</div>}
      {notice && <div className="payroll-notice" role="status">{notice}</div>}
      {hasPermission('payroll.runs.create') && <form className="payroll-create-form" onSubmit={createRun}>
        <label>Year<input type="number" min="2000" max="2100" value={year} onChange={event => setYear(Number(event.target.value))} required /></label>
        <label>Month<select value={month} onChange={event => setMonth(Number(event.target.value))}>{monthNames.map((name, index) => <option value={index + 1} key={name}>{name}</option>)}</select></label>
        <button className="primary-btn" disabled={working === 'create'}><Plus size={15} />{working === 'create' ? 'Creating…' : 'Create draft run'}</button>
      </form>}
      <div className="payroll-run-list">
        {!loading && runs.length === 0 && <div className="payroll-empty">No payroll runs yet. Create a draft to start the review workflow.</div>}
        {loading && <div className="payroll-empty">Loading payroll data…</div>}
        {runs.map(run => (
          <article className="payroll-run-card" key={run.id}>
            <div className="payroll-run-top">
              <div><strong>{monthNames[run.month - 1]} {run.year}</strong><small>{run.employee_count} employees · {run.issue_count} issues</small></div>
              <span className={`payroll-run-status status-${run.status}`}>{run.status.replaceAll('_', ' ')}</span>
            </div>
            <div className="payroll-run-totals">
              <div><span>Gross</span><strong>{money(run.total_gross, tenant.currency)}</strong></div>
              <div><span>Deductions</span><strong>{money(run.total_deductions, tenant.currency)}</strong></div>
              <div><span>Net payable</span><strong>{money(run.total_net, tenant.currency)}</strong></div>
            </div>
            {!!run.issue_count && <p className="payroll-issues">Review {run.issue_count} calculation issue{run.issue_count === 1 ? '' : 's'} before finalizing.</p>}
            <div className="payroll-run-actions">{actionsFor(run).map(({ action, label, icon: Icon }) => {
              const busy = working === `${run.id}:${action}`
              return <button key={action} className={action === 'reject' ? 'payroll-secondary-action' : 'primary-btn'} disabled={!!working} onClick={() => void runAction(run, action)}><Icon size={14} />{busy ? 'Working…' : label}</button>
            })}</div>
          </article>
        ))}
      </div>
      <div className="payroll-workflow-heading payslip-heading"><div><div className="eyebrow">Published records</div><h2>Payslips</h2><p>Published payslips returned by the backend</p></div></div>
      <div className="payroll-slip-list">
        {payslips.map(slip => <div className="payroll-slip-row" key={slip.id}>
          <div><strong>{slip.employee_name}</strong><small>{slip.employee_code} · {monthNames[slip.month - 1]} {slip.year}</small></div>
          <span>{money(slip.net_pay, tenant.currency)}</span>
          <span className={`payroll-run-status status-${slip.payment_status}`}>{slip.payment_status.replaceAll('_', ' ')}</span>
          <a href={`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'}/payslips/${slip.id}/pdf/`} target="_blank" rel="noreferrer">PDF <ChevronRight size={14} /></a>
        </div>)}
        {!loading && payslips.length === 0 && <div className="payroll-empty">No published payslips yet.</div>}
      </div>
    </section>
  )
}

export function TenantPayslips({ tenant }: { tenant: TenantUser['tenant'] }) {
  const [payslips, setPayslips] = useState<Payslip[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getTenantList<Payslip>('/payslips/').then(response => {
      if (active) setPayslips(response.results)
    }).catch(loadError => {
      if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load payslips.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  return (
    <section className="payroll-workflow">
      <div className="payroll-workflow-heading"><div><div className="eyebrow">Published records</div><h2>Payslips</h2><p>{tenant.name} · Published payslips from the backend</p></div></div>
      {error && <div className="tenant-api-error" role="alert">{error}</div>}
      <div className="payroll-slip-list">
        {payslips.map(slip => <div className="payroll-slip-row" key={slip.id}>
          <div><strong>{slip.employee_name}</strong><small>{slip.employee_code} · {monthNames[slip.month - 1]} {slip.year}</small></div>
          <span>{money(slip.net_pay, tenant.currency)}</span>
          <span className={`payroll-run-status status-${slip.payment_status}`}>{slip.payment_status.replaceAll('_', ' ')}</span>
          <a href={`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'}/payslips/${slip.id}/pdf/`} target="_blank" rel="noreferrer">PDF <ChevronRight size={14} /></a>
        </div>)}
        {loading && <div className="payroll-empty">Loading payslips…</div>}
        {!loading && payslips.length === 0 && <div className="payroll-empty">No published payslips yet.</div>}
      </div>
    </section>
  )
}
