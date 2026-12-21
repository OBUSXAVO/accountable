import type { ReactNode } from 'react'
import { Link } from 'react-router'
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
