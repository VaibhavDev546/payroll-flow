const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1').replace(/\/+$/, '')

export type TenantUser = {
  id: string
  email: string
  full_name: string
  tenant: { id: string; slug: string; name: string; status: string; currency: string; timezone: string }
  role: string
  permissions: string[]
}

export type ApiList<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

let csrfToken: string | null = null
let refreshRequest: Promise<boolean> | null = null

function isUnsafeMethod(method: string) {
  return !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method.toUpperCase())
}

async function getCsrfToken() {
  if (csrfToken) return csrfToken
  const response = await fetch(`${API_BASE_URL}/auth/csrf/`, { credentials: 'include' })
  const body = await response.json()
  const token = body?.csrfToken
  if (!response.ok || typeof token !== 'string') {
    throw new ApiError('Unable to initialize a secure connection to the backend.', response.status)
  }
  csrfToken = token
  return token
}

function getErrorMessage(body: unknown, fallback: string) {
  if (body && typeof body === 'object') {
    const data = body as Record<string, unknown>
    const error = data.error
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
      return error.message
    }
    if (typeof data.detail === 'string') return data.detail
    if (typeof data.message === 'string') return data.message
    const details = error && typeof error === 'object' && 'details' in error ? error.details : null
    if (details && typeof details === 'object') {
      const firstFieldError = Object.values(details).find(value => Array.isArray(value) && typeof value[0] === 'string')
      if (Array.isArray(firstFieldError)) return firstFieldError[0] as string
    }
  }
  return fallback
}

async function refreshTenantSession() {
  if (!refreshRequest) {
    refreshRequest = (async () => {
      const token = await getCsrfToken()
      const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRFToken': token },
      })
      return response.ok
    })().finally(() => {
      refreshRequest = null
    })
  }
  return refreshRequest
}

export async function tenantRequest<T>(path: string, init: RequestInit = {}, retryUnauthorized = true): Promise<T> {
  const method = init.method ?? 'GET'
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (isUnsafeMethod(method)) headers.set('X-CSRFToken', await getCsrfToken())
  const send = () => fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    method,
    headers,
    credentials: 'include',
  })

  let response = await send()
  const isTenantAuthEndpoint = ['/auth/login/', '/auth/refresh/', '/auth/logout/'].some(endpoint => path.endsWith(endpoint))
  if (response.status === 401 && retryUnauthorized && !isTenantAuthEndpoint && await refreshTenantSession()) {
    response = await send()
  }

  const body = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(getErrorMessage(body, `Backend request failed (${response.status}).`), response.status)
  return body as T
}

export function tenantLogin(tenant: string, email: string, password: string) {
  return tenantRequest<{
    user: { id: string; email: string; full_name: string }
    tenant: { id: string; slug: string; name: string }
  }>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ tenant, email, password }),
  }, false)
}

export function getTenantUser() {
  return tenantRequest<TenantUser>('/auth/me/')
}

export function tenantLogout() {
  return tenantRequest<{ detail: string }>('/auth/logout/', { method: 'POST' }, false)
}

export async function getTenantList<T>(path: string, page = 1): Promise<ApiList<T>> {
  const separator = path.includes('?') ? '&' : '?'
  const result = await tenantRequest<ApiList<T> | T[]>(`${path}${separator}page_size=100&page=${page}`)
  return Array.isArray(result)
    ? { count: result.length, next: null, previous: null, results: result }
    : result
}

export const apiBaseUrl = API_BASE_URL
