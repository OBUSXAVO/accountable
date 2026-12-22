import { act, render, renderHook, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePreview, type LineInput } from '../api/documents'
import { DocumentPreview } from './DocumentPreview'

const line = (description: string): LineInput => ({
  product_id: 1,
  description,
  quantity_hundredths: 100,
  unit_price_cents: 100,
})
const body = (text: string) => ({ lines: [line(text)] })
const answer = (page: string) => ({ pages: [page], lines: [100], subtotal_cents: 100, tax_cents: 0, total_cents: 100 })

/** Requests that wait until the test answers them, in any order. */
let requests: { body: { lines: LineInput[] }; reply: (status: number, content: unknown) => Promise<void> }[]

beforeEach(() => {
  vi.useFakeTimers()
  requests = []
  vi.stubGlobal('fetch', (_url: string, init: RequestInit) => {
    return new Promise<Response>((resolve) => {
      const reply = (status: number, content: unknown) =>
        act(async () => {
          resolve(Response.json(content, { status }))
          await vi.advanceTimersByTimeAsync(0)
        })
      requests.push({ body: JSON.parse(String(init.body)), reply })
    })
  })
})
afterEach(() => vi.useRealTimers())

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const start = (first: ReturnType<typeof body> | null) =>
  renderHook(({ value }) => usePreview('/quotes/preview', value), { initialProps: { value: first } })

describe('usePreview', () => {
  it('asks once after a pause in the typing', async () => {
    const { result, rerender } = start(body('a'))
    for (const text of ['ab', 'abc', 'abcd', 'abcde']) {
      await wait(100)
      rerender({ value: body(text) })
    }
    expect(requests).toHaveLength(0)
    await wait(400)
    expect(requests.map((r) => r.body)).toEqual([body('abcde')])
    await requests[0].reply(200, answer('uno'))
    expect(result.current.preview).toEqual({ ...answer('uno'), sent: [line('abcde')] })
  })

  it('ignores an old answer that arrives late', async () => {
    const { result, rerender } = start(body('a'))
    await wait(400)
    rerender({ value: body('b') })
    await wait(400)
    await requests[1].reply(200, answer('nueva'))
    await requests[0].reply(200, answer('vieja'))
    expect(result.current.preview?.pages).toEqual(['nueva'])
  })

  it('shows an answer that arrives when the next line is already unfinished', async () => {
    const { result, rerender } = start(body('a'))
    await wait(400)
    rerender({ value: null })
    await requests[0].reply(200, answer('uno'))
    expect(result.current.preview?.pages).toEqual(['uno'])
  })

  it('shows nothing of another document', async () => {
    const { result, rerender } = renderHook(({ path }) => usePreview(path, body('a')), {
      initialProps: { path: '/quotes/1/preview' },
    })
    await wait(400)
    rerender({ path: '/quotes/2/preview' })
    await requests[0].reply(200, answer('la uno'))
    expect(result.current.preview).toBeNull()
  })

  it('keeps the last preview while a line is unfinished, and when the server fails', async () => {
    const { result, rerender } = start(body('a'))
    await wait(400)
    await requests[0].reply(200, answer('uno'))
    rerender({ value: null })
    await wait(1000)
    expect(requests).toHaveLength(1)
    expect(result.current).toMatchObject({ preview: { pages: ['uno'] }, error: null })
    rerender({ value: body('c') })
    await wait(400)
    await requests[1].reply(500, { detail: 'El servidor falló' })
    expect(result.current).toMatchObject({ preview: { pages: ['uno'] }, error: 'El servidor falló' })
  })
})

describe('DocumentPreview', () => {
  it('shows each page as an image', () => {
    const preview = { ...answer('<svg>ñ#</svg>'), pages: ['<svg>ñ#</svg>', '<svg/>'], sent: [] }
    render(<DocumentPreview preview={preview} error={null} />)
    const first = screen.getByRole('img', { name: 'Vista previa, página 1 de 2' })
    expect(decodeURIComponent(first.getAttribute('src')!)).toBe('data:image/svg+xml,<svg>ñ#</svg>')
    expect(screen.getByRole('img', { name: 'Vista previa, página 2 de 2' })).toBeInTheDocument()
  })

  it('says what it is waiting for, and what failed', () => {
    const { rerender } = render(<DocumentPreview preview={null} error={null} />)
    expect(screen.getByText('La vista previa aparecerá aquí.')).toBeInTheDocument()
    rerender(<DocumentPreview preview={null} error="No hay conexión con el servidor" />)
    expect(screen.getByRole('alert')).toHaveTextContent('No hay conexión con el servidor')
  })
})
