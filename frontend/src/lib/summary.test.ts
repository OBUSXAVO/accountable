import { expect, it } from 'vitest'
import type { Dashboard } from '../api/types'
import { summarySentence } from './summary'

const base = {
  today: '2026-12-18',
  won_this_month: 37000,
  negotiation_closing_this_month: 2,
  late_deals: 0,
} as Dashboard

it('builds the dashboard sentence from the figures', () => {
  expect(summarySentence(base)).toBe(
    'Diciembre lleva US$ 37.000 ganados. Dos acuerdos en negociación cierran antes de fin de mes.',
  )
  expect(summarySentence({ ...base, negotiation_closing_this_month: 1 })).toContain('Un acuerdo en negociación cierra')
  expect(summarySentence({ ...base, won_this_month: 0, negotiation_closing_this_month: 0, late_deals: 3 })).toBe(
    'Diciembre todavía no tiene acuerdos ganados. Hay 3 acuerdos retrasados por revisar.',
  )
})
