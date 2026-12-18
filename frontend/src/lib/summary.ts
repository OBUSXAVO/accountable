import type { Dashboard } from '../api/types'
import { MONTH_NAMES } from '../charts/common'
import { money } from './format'

const WORDS = ['Ningún', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez']

function count(n: number): string {
  return WORDS[n] ?? String(n)
}

/** The serif sentence of the dashboard, built from the figures. */
export function summarySentence(data: Dashboard): string {
  const month = MONTH_NAMES[Number(data.today.slice(5, 7)) - 1]
  const monthName = month[0].toUpperCase() + month.slice(1)
  const first =
    data.won_this_month > 0
      ? `${monthName} lleva ${money(data.won_this_month)} ganados.`
      : `${monthName} todavía no tiene acuerdos ganados.`
  const closing = data.negotiation_closing_this_month
  if (closing > 0) {
    const verb = closing === 1 ? 'acuerdo en negociación cierra' : 'acuerdos en negociación cierran'
    return `${first} ${count(closing)} ${verb} antes de fin de mes.`
  }
  if (data.late_deals > 0) {
    const noun = data.late_deals === 1 ? 'acuerdo retrasado' : 'acuerdos retrasados'
    return `${first} Hay ${data.late_deals} ${noun} por revisar.`
  }
  return first
}
