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

/** One record with everything its page shows, or undefined if there is no such record. */
const DETAILS: Record<string, (id: number) => unknown> = {
  organizations: (id) => {
    if (id === 1) return data.organizationDetail
    const org = byId(data.organizations, id)
    return org && { ...org, ...data.authored, contacts: [], deals: [] }
  },
  contacts: (id) => {
    if (id === 1) return data.contactDetail
    const contact = byId(data.contacts, id)
    return contact && { ...contact, ...data.authored, organization: null, deals: [], timeline: [] }
  },
  deals: (id) => {
    if (id === 2) return data.dealDetail
    const deal = byId(data.deals, id)
    return deal && { ...deal, ...data.authored, timeline: [] }
  },
  products: (id) => byId(data.products, id),
}

function read(path: string): { status: number; body: unknown } {
  const simple: Record<string, unknown> = {
    '/organizations': data.organizations,
    '/contacts': data.contacts,
    '/deals': data.deals,
    '/products': data.products,
    '/pipeline': data.pipeline,
    '/dashboard': data.dashboard,
    '/today': { today: data.TODAY },
    '/me': data.me,
    '/config': { supabase_url: AUTH_URL, supabase_publishable_key: 'sb_publishable_test' },
  }
  if (path in simple) return { status: 200, body: simple[path] }
  if (path.startsWith('/search')) {
    const nothing = path.endsWith('=zzz')
    const results = {
      organizations: [data.organizations[0]],
      contacts: [data.contacts[0]],
      deals: [data.deals[1]],
      products: [data.products[0]],
    }
    return { status: 200, body: nothing ? { organizations: [], contacts: [], deals: [], products: [] } : results }
  }
  if (path.endsWith('/delete-impact')) return { status: 200, body: { contacts: 1, deals: 2, activities: 3 } }

  const [, kind, raw] = path.split('/')
  const found = DETAILS[kind]?.(Number(raw))
  return found ? { status: 200, body: found } : NOT_FOUND
}

function write(method: string, path: string, body: unknown): { status: number; body: unknown } {
  if (method === 'DELETE') return { status: 204, body: null }
  const [, kind, raw] = path.split('/')
  const id = raw ? Number(raw) : 99
  const fields = (body ?? {}) as Record<string, unknown>
  if (kind === 'organizations') return { status: 200, body: { ...data.organizationDetail, ...fields, id } }
  if (kind === 'contacts') return { status: 200, body: { ...data.contactDetail, ...fields, id } }
  if (kind === 'deals') return { status: 200, body: { ...data.dealDetail, ...fields, id } }
  if (kind === 'products') return { status: 200, body: { ...data.products[0], ...fields, id } }
  return { status: 200, body: { ...data.activities[0], ...fields, id } }
}

export function installFakeApi() {
  const calls: Call[] = []
  const failures: Failure[] = []
  const holds: { method: string; path: string; until: Promise<void> }[] = []
  /** Why a record cannot be deleted, by the path that asks for it. */
  const blocked: Record<string, string> = {}
  const settings = { ...data.companySettings }

  /** The one record that keeps what is saved: its page reads it again after saving. */
  const answerSettings = (body: unknown) => {
    if (body) Object.assign(settings, body, { updated_at: `${data.TODAY}T10:00:00`, updated_by_name: data.me.name })
    return { status: 200, body: settings }
  }

  const answerTo = (method: string, path: string, body: unknown) => {
    if (path === '/settings') return answerSettings(body)
    if (path in blocked) return { status: 200, body: { contacts: 0, deals: 0, activities: 0, blocked: blocked[path] } }
    return method === 'GET' ? read(path) : write(method, path, body)
  }

  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    if (url.startsWith(AUTH_URL)) return authAnswer(url, init)
    const method = init.method ?? 'GET'
    const path = url.replace(/^\/api/, '')
    const body = init.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, path, body })
    await holds.find((h) => h.method === method && h.path === path)?.until

    const index = failures.findIndex((f) => f.method === method && path.startsWith(f.path))
    if (index >= 0) {
      const [failure] = failures.splice(index, 1)
      return new Response(JSON.stringify({ detail: failure.detail }), { status: failure.status })
    }
    const answer = answerTo(method, path, body)
    if (answer.status === 204) return new Response(null, { status: 204 })
    return new Response(JSON.stringify(answer.body), {
      status: answer.status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)

  return {
    calls,
    /** What /settings answers. A test can change it. */
    settings,
    /** The writes made so far, as "METHOD /path". */
    writes: () => calls.filter((c) => c.method !== 'GET').map((c) => `${c.method} ${c.path}`),
    /** The record at this path has documents that keep it from being deleted. */
    block(path: string, reason: string) {
      blocked[`${path}/delete-impact`] = reason
    },
    /** A slow network: these calls wait until the function it returns is called. */
    hold(method: string, path: string) {
      let release = () => {}
      const until = new Promise<void>((resolve) => (release = resolve))
      holds.push({ method, path, until })
      return release
    },
    /** The next call with this method to a path that starts with `path` answers with an error. */
    fail(method: string, path: string, status: number, detail: unknown) {
      failures.push({ method, path, status, detail })
    },
  }
}
