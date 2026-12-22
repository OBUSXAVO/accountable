import { useEffect, useState } from 'react'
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

/**
 * The document as it would be saved now, asked for after a pause in the typing. With null, because
 * something is unfinished, it asks for nothing. It keeps the last preview until there is another.
 */
export function usePreview<T extends { lines: LineInput[] }>(path: string, body: T | null) {
  const [state, setState] = useState<{ preview: Preview | null; error: string | null }>({ preview: null, error: null })
  // As text, so that rendering again with the same values asks for nothing.
  const text = body && JSON.stringify(body)
  useEffect(() => {
    if (text === null) return
    let old = false
    const timer = setTimeout(async () => {
      const sent: T = JSON.parse(text)
      try {
        const answer = await api<PreviewAnswer>(path, { method: 'POST', body: sent })
        if (!old) setState({ preview: { ...answer, sent: sent.lines }, error: null })
      } catch (error) {
        if (!old) setState((last) => ({ ...last, error: error instanceof Error ? error.message : 'No se pudo cargar' }))
      }
    }, PAUSE)
    return () => {
      old = true
      clearTimeout(timer)
    }
  }, [path, text])
  return state
}
