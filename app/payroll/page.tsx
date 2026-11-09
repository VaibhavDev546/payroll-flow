'use client'

import { PayrollWorkflow } from '@/components/payroll-workflow'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'

function Payroll() {
  const { user } = useTenantWorkspace()
  if (!user) return null
  return <PayrollWorkflow tenant={user.tenant} permissions={user.permissions} />
}

export default function PayrollPage() {
  return <TenantShell><Payroll /></TenantShell>
}
