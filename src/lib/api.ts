export type SessionState = {
  authenticated: boolean
  bootstrapNeeded: boolean
}

export type ServerConfig = {
  listen: string
  stateDir: string
  fuseMountBase: string
  secureDir: string
  policyDir: string
  mountPolicy: string
  sandbox: boolean
}

export type TransportStatus = {
  configured: boolean
  initialized: boolean
  listening: boolean
  listen: string
  address?: string
}

export type PairingStatus = {
  initialized: boolean
  stateDir: string
  serverFingerprint?: string
  tokenPresent: boolean
  token?: string
  tokenExpiresAt?: string
  tokenError?: string
}

export type ServerStatus = {
  startedAt: string
  uptimeSeconds: number
  transport: TransportStatus
  pairing: PairingStatus
  policyCount: number
  bootstrapNeeded: boolean
}

export type PairingPayload = {
  pairing: PairingStatus
  transportState?: TransportStatus
}

export type PolicySummary = {
  name: string
  disabled?: boolean
  updatedAt: string
}

export type PolicyDocument = {
  name: string
  source: string
  updatedAt: string
}

export type RuntimeEvent = {
  id: string
  type: string
  level: string
  message: string
  timestamp: string
  data?: Record<string, string>
}

type ApiErrorPayload = {
  error?: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  headers.set('Content-Type', 'application/json')

  const response = await fetch(`/api/admin${path}`, {
    credentials: 'include',
    headers,
    ...init,
  })

  if (!response.ok) {
    let payload: ApiErrorPayload | undefined
    try {
      payload = (await response.json()) as ApiErrorPayload
    } catch {
      payload = undefined
    }
    throw new Error(payload?.error ?? `Request failed with ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export function formatError(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback
}

export const api = {
  session: () => request<SessionState>('/session/me'),
  bootstrap: (password: string) =>
    request<SessionState>('/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  login: (password: string) =>
    request<SessionState>('/session/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  logout: () =>
    request<void>('/session/logout', {
      method: 'POST',
    }),
  serverConfig: () => request<ServerConfig>('/server/config'),
  serverStatus: () => request<ServerStatus>('/server/status'),
  pairingCurrent: () => request<PairingPayload>('/pairing/current'),
  pairingInit: (hosts: string) =>
    request<PairingPayload>('/pairing/init', {
      method: 'POST',
      body: JSON.stringify({ hosts }),
    }),
  pairingToken: () =>
    request<PairingPayload>('/pairing/token', {
      method: 'POST',
    }),
  policies: () => request<{ policies: PolicySummary[] }>('/policies'),
  policy: (name: string) => request<PolicyDocument>(`/policies/${encodeURIComponent(name)}`),
  createPolicy: (name: string, source: string) =>
    request<PolicyDocument>('/policies', {
      method: 'POST',
      body: JSON.stringify({ name, source }),
    }),
  savePolicy: (name: string, source: string) =>
    request<PolicyDocument>(`/policies/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify({ source }),
    }),
  validatePolicy: (name: string, source: string) =>
    request<{ ok: boolean; errors?: string[] }>('/policies/validate', {
      method: 'POST',
      body: JSON.stringify({ name, source }),
    }),
  deletePolicy: (name: string) =>
    request<void>(`/policies/${encodeURIComponent(name)}`, { method: 'DELETE' }),
  togglePolicy: (name: string) =>
    request<void>(`/policies/${encodeURIComponent(name)}/toggle`, { method: 'POST' }),
  runtimeEvents: (params?: { minLevel?: string; q?: string; limit?: number; offset?: number }) => {
    const qs = new URLSearchParams()
    if (params?.minLevel) qs.set('minLevel', params.minLevel)
    if (params?.q) qs.set('q', params.q)
    if (params?.limit != null) qs.set('limit', String(params.limit))
    if (params?.offset != null) qs.set('offset', String(params.offset))
    const query = qs.toString()
    return request<{ events: RuntimeEvent[]; total: number }>(
      '/runtime/events' + (query ? '?' + query : ''),
    )
  },
}
