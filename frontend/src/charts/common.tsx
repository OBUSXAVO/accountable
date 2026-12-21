export const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/** "2026-03-01" -> "mar" */
export function monthLabel(iso: string): string {
  return MONTHS[Number(iso.slice(5, 7)) - 1]
}

/** "2026-03-01" -> "marzo de 2026" */
export function monthLong(iso: string): string {
  return `${MONTH_NAMES[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}`
}

export const AXIS_TICK = { fill: '#5B7883', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }
export const GRID = '#E3EAEC'

export function ChartTooltip({
  title,
  rows,
}: {
  title: string
  rows: { label: string; value: string; color: string }[]
}) {
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{title}</div>
      {rows.map((row) => (
        <div key={row.label} className="chart-tooltip-row">
          <span className="dot" style={{ background: row.color }} />
          {row.label}
          <b className="num">{row.value}</b>
        </div>
      ))}
    </div>
  )
}

/** "2026-01-01" -> "ene 2026" */
export function monthShort(iso: string): string {
  return `${monthLabel(iso)} ${iso.slice(0, 4)}`
}
