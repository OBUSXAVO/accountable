import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Authored } from '../api/types'
import { dmy } from '../lib/format'
import { Icon } from './Icon'

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="back-link">
      <Icon name="back" size={16} />
      {label}
    </Link>
  )
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="facts">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? <span className="muted">Sin indicar</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The author of the records that nobody added by hand. */
export const SAMPLE_DATA = 'Datos de ejemplo'

/** Who did something, and the day. */
export const signed = (name: string, when: string) => (
  <>
    {name}, <span className="num">{dmy(when)}</span>
  </>
)

/** The facts about who added a record and, once someone has saved it, who changed it last. */
export function authorship(record: Authored): [string, ReactNode][] {
  const facts: [string, ReactNode][] = [
    ['Añadido por', signed(record.created_by_name ?? SAMPLE_DATA, record.created_at)],
  ]
  if (record.updated_by_name) facts.push(['Último cambio', signed(record.updated_by_name, record.updated_at)])
  return facts
}

export function LinkedList<T extends { id: number }>({
  items,
  empty,
  render,
}: {
  items: T[]
  empty: string
  render: (item: T) => ReactNode
}) {
  if (items.length === 0) return <p className="muted linked-empty">{empty}</p>
  return (
    <ul className="linked">
      {items.map((item) => (
        <li key={item.id}>{render(item)}</li>
      ))}
    </ul>
  )
}
