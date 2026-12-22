// A stand-in for the backend behind fetch: GETs answer with the data in data.ts, writes
// answer as the API would and are recorded, and fail() makes the next matching call fail.
import { vi } from 'vitest'
import * as data from './data'

export interface Call {
  method: string
  path: string
  body: unknown
}

interface Failure {
  method: string
  path: string
  status: number
  detail: unknown
}

const AUTH_URL = 'http://auth.test'
export const PASSWORD = 'la contraseña de prueba'

/** Supabase Auth: one password works, and signing out always does. */
function authAnswer(url: string, init: RequestInit): Response {
  if (!url.includes('/token')) return new Response(null, { status: 204 })
  const { password } = JSON.parse(String(init.body))
  if (password !== PASSWORD)
    return Response.json(
      { code: 'invalid_credentials', message: 'no' },
      { status: 400, headers: { 'X-Supabase-Api-Version': '2024-01-01' } },
    )
  return Response.json({
    access_token: 'a.test.token',
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: 3600,
    user: { id: data.me.id, email: data.me.email },
  })
}

const NOT_FOUND = { status: 404, body: { detail: 'No se encontró el registro' } }

function byId<T extends { id: number }>(items: T[], id: number) {
  return items.find((item) => item.id === id)
}

function read(path: string): { status: number; body: unknown } {
  const simple: Record<string, unknown> = {
    '/organizations': data.organizations,
    '/contacts': data.contacts,
    '/deals': data.deals,
    '/pipeline': data.pipeline,
    '/dashboard': data.dashboard,
    '/today': { today: data.TODAY },
    '/me': data.me,
    '/config': { supabase_url: AUTH_URL, supabase_publishable_key: 'sb_publishable_test' },
  }
  if (path in simple) return { status: 200, body: simple[path] }
  if (path.startsWith('/search')) {
    const nothing = path.endsWith('=zzz')
    const results = { organizations: [data.organizations[0]], contacts: [data.contacts[0]], deals: [data.deals[1]] }
    return { status: 200, body: nothing ? { organizations: [], contacts: [], deals: [] } : results }
  }
  if (path.endsWith('/delete-impact')) return { status: 200, body: { contacts: 1, deals: 2, activities: 3 } }

  const [, kind, raw] = path.split('/')
  const id = Number(raw)
  if (kind === 'organizations') {
    if (id === 1) return { status: 200, body: data.organizationDetail }
    const org = byId(data.organizations, id)
    return org ? { status: 200, body: { ...org, ...data.authored, contacts: [], deals: [] } } : NOT_FOUND
  }
  if (kind === 'contacts') {
    if (id === 1) return { status: 200, body: data.contactDetail }
    const contact = byId(data.contacts, id)
    return contact
      ? { status: 200, body: { ...contact, ...data.authored, organization: null, deals: [], timeline: [] } }
      : NOT_FOUND
  }
  if (kind === 'deals') {
    if (id === 2) return { status: 200, body: data.dealDetail }
    const deal = byId(data.deals, id)
    return deal ? { status: 200, body: { ...deal, ...data.authored, timeline: [] } } : NOT_FOUND
  }
  return NOT_FOUND
}

function write(method: string, path: string, body: unknown): { status: number; body: unknown } {
  if (method === 'DELETE') return { status: 204, body: null }
  const [, kind, raw] = path.split('/')
  const id = raw ? Number(raw) : 99
  const fields = (body ?? {}) as Record<string, unknown>
  if (kind === 'organizations') return { status: 200, body: { ...data.organizationDetail, ...fields, id } }
  if (kind === 'contacts') return { status: 200, body: { ...data.contactDetail, ...fields, id } }
  if (kind === 'deals') return { status: 200, body: { ...data.dealDetail, ...fields, id } }
  return { status: 200, body: { ...data.activities[0], ...fields, id } }
}

export function installFakeApi() {
  const calls: Call[] = []
  const failures: Failure[] = []

  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    if (url.startsWith(AUTH_URL)) return authAnswer(url, init)
    const method = init.method ?? 'GET'
    const path = url.replace(/^\/api/, '')
    const body = init.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, path, body })

    const index = failures.findIndex((f) => f.method === method && path.startsWith(f.path))
    if (index >= 0) {
      const [failure] = failures.splice(index, 1)
      return new Response(JSON.stringify({ detail: failure.detail }), { status: failure.status })
    }
    const answer = method === 'GET' ? read(path) : write(method, path, body)
    if (answer.status === 204) return new Response(null, { status: 204 })
    return new Response(JSON.stringify(answer.body), {
      status: answer.status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)

  return {
    calls,
    /** The writes made so far, as "METHOD /path". */
    writes: () => calls.filter((c) => c.method !== 'GET').map((c) => `${c.method} ${c.path}`),
    /** The next call with this method to a path that starts with `path` answers with an error. */
    fail(method: string, path: string, status: number, detail: unknown) {
      failures.push({ method, path, status, detail })
    },
  }
}
