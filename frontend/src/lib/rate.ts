// A tax rate is kept in thousandths of a point, as a whole number: 16 % is 16000.

/** "8,875" or "8.875" -> 8875; anything that is not from 0 to 100 -> null. */
export function parseRate(text: string): number | null {
  const match = /^(\d{1,3})(?:[.,](\d{1,3}))?$/.exec(text.trim())
  if (!match) return null
  const thousandths = Number(match[1] + (match[2] ?? '').padEnd(3, '0'))
  return thousandths <= 100_000 ? thousandths : null
}

/** 8875 -> "8,875", to fill a form field that parseRate reads back. */
export function rateText(thousandths: number): string {
  return String(thousandths / 1000).replace('.', ',')
}
