const integer = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' })

/** US$ 12.500 */
export function money(value: number): string {
  return `US$ ${integer.format(Math.round(value))}`
}

/** US$ 1,64 M, US$ 85 k; small amounts in full. */
export function moneyShort(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1e6) {
    const text = (value / 1e6)
      .toFixed(2)
      .replace(/\.?0+$/, '')
      .replace('.', ',')
    return `US$ ${text} M`
  }
  if (abs >= 1e3) return `US$ ${Math.round(value / 1e3)} k`
  return money(value)
}

/** 2026-12-18 (or a full ISO timestamp) -> 18/12/2026 */
export function dmy(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

/** 2026-12-18 -> 18/12 */
export function dm(iso: string): string {
  return dmy(iso).slice(0, 5)
}

export function percent(value: number): string {
  return `${integer.format(Math.round(value))} %`
}

function dayNumber(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000
}

/** Days between two ISO dates, counted on the calendar (b - a). */
export function daysBetween(a: string, b: string): number {
  return dayNumber(b) - dayNumber(a)
}

/** "hoy", "ayer", "hace 3 días", "mañana", "en 5 días", relative to the server's today. */
export function relativeDay(iso: string, today: string): string {
  const diff = daysBetween(today, iso)
  if (diff === 0) return 'hoy'
  if (diff === -1) return 'ayer'
  if (diff === 1) return 'mañana'
  if (diff < 0) {
    const days = -diff
    if (days < 30) return `hace ${days} días`
    const months = Math.round(days / 30)
    return months === 1 ? 'hace 1 mes' : `hace ${months} meses`
  }
  return `en ${diff} días`
}

/** "Luis Vega" -> LV, "ana.ruiz@acme.com" -> AR, "ana@acme.com" -> A */
export function initials(name: string): string {
  const words = name
    .split('@')[0]
    .split(/[\s._-]+/)
    .filter(Boolean)
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return picked.map((word) => word[0].toUpperCase()).join('')
}
