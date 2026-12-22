import { useEffect, useRef, useState } from 'react'
import { api } from './client'

/** A line of a quote or an invoice, as the API takes it. */
export interface LineInput {
  product_id: number
  description: string
  /** 1,5 is 150. */
  quantity_hundredths: number
  unit_price_cents: number
}

interface PreviewAnswer {
  /** One SVG image for each page. */
  pages: string[]
  /** The amount of each line, in order. */
  lines: number[]
  subtotal_cents: number
  tax_cents: number
  total_cents: number
}

export interface Preview extends PreviewAnswer {
  /** The lines that these amounts are for. */
  sent: LineInput[]
}

const PAUSE = 400

interface Shown {
  path: string
  /** Which request this came from: an older one may be answered later. */
  order: number
  preview: Preview | null
  error: string | null
}

/**
 * The document as it would be saved now, asked for after a pause in the typing. With null, because
 * something is unfinished, it asks for nothing. It keeps the last preview until there is another.
 */
export function usePreview<T extends { lines: LineInput[] }>(path: string, body: T | null) {
  const [shown, setShown] = useState<Shown>({ path, order: 0, preview: null, error: null })
  const requests = useRef(0)
  // As text, so that rendering again with the same values asks for nothing.
  const text = body && JSON.stringify(body)
  useEffect(() => {
    if (text === null) return
    // Only the wait is cancelled: the answer to a request already sent is still worth showing.
    const timer = setTimeout(async () => {
      const order = ++requests.current
      const show = (next: { preview: Preview } | { error: string }) =>
        setShown((last) => {
          if (order < last.order) return last
          return { path, order, preview: last.path === path ? last.preview : null, error: null, ...next }
        })
      const sent: T = JSON.parse(text)
      try {
        const answer = await api<PreviewAnswer>(path, { method: 'POST', body: sent })
        show({ preview: { ...answer, sent: sent.lines } })
      } catch (error) {
        show({ error: error instanceof Error ? error.message : 'No se pudo cargar' })
      }
    }, PAUSE)
    return () => clearTimeout(timer)
  }, [path, text])
  // Nothing of another document.
  return shown.path === path ? { preview: shown.preview, error: shown.error } : { preview: null, error: null }
}
