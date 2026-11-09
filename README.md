# Payroll Flow

## Run with the ERP Management backend

1. Start Django from `..\saas_backend` following its README.
2. Copy `.env.example` to `.env.local` if your API or Super Admin URL differs from the local defaults.
3. From this folder, install the project's dependencies and start the tenant app:

   ```powershell
   pnpm install
   pnpm dev -- --port 3000
   ```

4. Open `http://localhost:3000` and sign in with a tenant slug, email, and password. The tenant account must have an active membership and the relevant payroll permissions.

Payroll Flow uses tenant-specific HTTP-only cookies, CSRF protection, and the backend's tenant-scoped payroll-run and payslip endpoints. Super Admin uses a different cookie namespace and links to this app from its sidebar. For local development, the backend CORS and CSRF allowed origins should include both `http://localhost:3000` and `http://localhost:3001`.
