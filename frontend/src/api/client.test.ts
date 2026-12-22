import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, connectSession, download } from './client'

function answer(status: number, body?: unknown) {
  const text = body === undefined ? null : typeof body === 'string' ? body : JSON.stringify(body)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(text, { status })),
  )
}

async function failure(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise
  } catch (error) {
    return error as ApiError
  }
  throw new Error('the call did not fail')
}

afterEach(() => vi.unstubAllGlobals())

describe('api', () => {
  it('sends JSON and reads JSON back', async () => {
    answer(200, { id: 1 })
    expect(await api('/organizations', { method: 'POST', body: { name: 'Acme' } })).toEqual({ id: 1 })
    expect(fetch).toHaveBeenCalledWith('/api/organizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":"Acme"}',
    })
  })

  it('returns nothing for a 204', async () => {
    answer(204)
    expect(await api('/deals/1', { method: 'DELETE' })).toBeUndefined()
  })

  it('turns a 422 into a message per field', async () => {
    answer(422, { detail: [{ field: 'name', message: 'Este campo es obligatorio' }] })
    const error = await failure(api('/organizations'))
    expect(error.status).toBe(422)
    expect(error.message).toBe('Este campo es obligatorio')
    expect(error.fields).toEqual({ name: 'Este campo es obligatorio' })
  })

  it('keeps a 422 with no fields readable', async () => {
    answer(422, { detail: [] })
    expect((await failure(api('/organizations'))).message).toBe('Revisa los datos')
  })

  it('uses the server message when there is one', async () => {
    answer(409, { detail: 'Ya existe' })
    expect((await failure(api('/organizations'))).message).toBe('Ya existe')
  })

  it('explains a 404 and any other failure in Spanish', async () => {
    answer(404, 'not json')
    expect((await failure(api('/organizations/9'))).message).toBe('No se encontró el registro')
    answer(500)
    expect((await failure(api('/organizations'))).message).toMatch(/No se pudo completar la operación/)
  })

  it('says when the server cannot be reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    const error = await failure(api('/organizations'))
    expect(error.status).toBe(0)
    expect(error.message).toBe('No hay conexión con el servidor')
  })
})

describe('download', () => {
  it('saves the file under its name, asking with the session', async () => {
    connectSession({ token: async () => 'a.b.c', rejected: () => {} })
    answer(200, '%PDF')
    const saved: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(`${this.download} ${this.href}`)
    })
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:pdf', revokeObjectURL: vi.fn() })
    await download('/quotes/1/pdf', 'QT-0001.pdf')
    expect(saved).toEqual(['QT-0001.pdf blob:pdf'])
    expect(fetch).toHaveBeenCalledWith(
      '/api/quotes/1/pdf',
      expect.objectContaining({ headers: { Authorization: 'Bearer a.b.c' } }),
    )
    connectSession(null)
  })

  it('says so when the connection drops halfway', async () => {
    const response = new Response('%PDF')
    vi.spyOn(response, 'blob').mockRejectedValue(new TypeError('network error'))
    vi.stubGlobal('fetch', async () => response)
    expect((await failure(download('/quotes/1/pdf', 'x.pdf'))).message).toBe('No hay conexión con el servidor')
  })

  it('fails like any other call', async () => {
    const rejected = vi.fn()
    connectSession({ token: async () => 'a.b.c', rejected })
    answer(401, { detail: 'Tu sesión no es válida' })
    expect((await failure(download('/quotes/1/pdf', 'x.pdf'))).message).toBe('Tu sesión no es válida')
    expect(rejected).toHaveBeenCalledOnce()
    connectSession(null)
  })
})
