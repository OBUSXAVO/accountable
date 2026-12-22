import type { ContactStatus, Stage } from '../api/types'
import { dm } from '../lib/format'
import { CONTACT_STATUSES, stageInfo } from '../lib/stages'

export function StageChip({ stage }: { stage: Stage }) {
  const info = stageInfo(stage)
  return (
    <span className="chip" style={{ background: info.color, color: info.ink }}>
      {info.name}
    </span>
  )
}

export function StatusChip({ status }: { status: ContactStatus }) {
  const info = CONTACT_STATUSES.find((s) => s.id === status)!
  return (
    <span className="chip" style={{ background: info.color, color: info.ink }}>
      {info.name}
    </span>
  )
}

export function ActiveChip({ active }: { active: boolean }) {
  return <span className={active ? 'chip chip-active' : 'chip chip-archived'}>{active ? 'Activo' : 'Archivado'}</span>
}

/** Shown only when the API marks the deal as late. */
export function LateChip({
  deal,
  withDate = true,
}: {
  deal: { is_late: boolean; close_date: string }
  withDate?: boolean
}) {
  if (!deal.is_late) return null
  return <span className="chip chip-late">{withDate ? `Retrasado ${dm(deal.close_date)}` : 'Retrasado'}</span>
}
