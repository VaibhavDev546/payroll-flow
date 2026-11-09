'use client'

import { TenantPayslips } from '@/components/payroll-workflow'
import { TenantShell, useTenantWorkspace } from '@/components/tenant-shell'

function Payslips() {
  const { user } = useTenantWorkspace()
  if (!user) return null
  return <TenantPayslips tenant={user.tenant} />
}

export default function PayslipsPage() {
  return <TenantShell><Payslips /></TenantShell>
}
