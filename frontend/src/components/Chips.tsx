import type { ContactStatus, Stage } from '../api/types'
import { dm } from '../lib/format'
import { CONTACT_STATUSES, stageInfo } from '../lib/stages'

/** A status, with its name and its colors. */
export function Chip({ info }: { info: { name: string; color: string; ink: string } }) {
  return (
    <span className="chip" style={{ background: info.color, color: info.ink }}>
      {info.name}
    </span>
  )
}

export function StageChip({ stage }: { stage: Stage }) {
  return <Chip info={stageInfo(stage)} />
}

export function StatusChip({ status }: { status: ContactStatus }) {
  return <Chip info={CONTACT_STATUSES.find((s) => s.id === status)!} />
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
