import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react'
import { Link } from 'react-router'
import { useDeleteActivity, useUpdateActivity } from '../api/queries'
import type { Activity } from '../api/types'
import { dm, dmy } from '../lib/format'
import { activityTypeName } from '../lib/stages'
import { ActivityForm } from './ActivityForm'
import { Button, IconButton } from './Button'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { useToast } from './Toast'

export function FollowUpBadge({ activity }: { activity: Activity }) {
  if (!activity.follow_up_date) return null
  const status = activity.follow_up_status
  const label =
    status === 'overdue' ? `Vencido ${dm(activity.follow_up_date)}` : `Seguimiento ${dmy(activity.follow_up_date)}`
  return <span className={`follow-badge ${status ?? ''}`}>{label}</span>
}

export function DoneBox({ activity, label = 'Hecho' }: { activity: Activity; label?: string }) {
  const update = useUpdateActivity()
  const toast = useToast()
  // Ticks at once, while the save is in flight; goes back by itself if the server says no.
  const [checked, setChecked] = useOptimistic(activity.done)
  const [, startTransition] = useTransition()
  return (
    <label className="done-box">
      <input
        type="checkbox"
        checked={checked}
        aria-label={label ? undefined : `Marcar como hecho: ${activity.description}`}
        onChange={(event) => {
          const done = event.target.checked
          startTransition(async () => {
            setChecked(done)
            try {
              await update.mutateAsync({ id: activity.id, data: { done } })
              toast(done ? 'Seguimiento hecho' : 'Seguimiento pendiente')
            } catch {
              toast('No se pudo actualizar el seguimiento', 'error')
            }
          })
        }}
      />
      <span>{label}</span>
    </label>
  )
}

function EntryMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  return (
    <div className="entry-menu" ref={ref}>
      <IconButton icon="more" label="Opciones de la actividad" aria-expanded={open} onClick={() => setOpen(!open)} />
      {open && (
        <div className="menu" role="menu" tabIndex={-1} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
          <button type="button" role="menuitem" onClick={() => (setOpen(false), onEdit())}>
            <Icon name="edit" size={15} /> Editar
          </button>
          <button type="button" role="menuitem" className="danger" onClick={() => (setOpen(false), onDelete())}>
            <Icon name="trash" size={15} /> Eliminar
          </button>
        </div>
      )}
    </div>
  )
}

export function Timeline({ activities, showDeal = false }: { activities: Activity[]; showDeal?: boolean }) {
  const [editing, setEditing] = useState<Activity | null>(null)
  const [deleting, setDeleting] = useState<Activity | null>(null)
  const remove = useDeleteActivity()
  const toast = useToast()

  if (activities.length === 0) {
    return <p className="muted timeline-empty">Todavía no hay actividad. Registra la primera arriba.</p>
  }

  return (
    <>
      <ol className="timeline" aria-label="Línea de tiempo">
        {activities.map((activity) => {
          const system = activity.type === 'stage_change'
          return (
            <li key={activity.id} className={system ? 'entry system' : 'entry'}>
              <span className={`entry-icon ${activity.type}`}>
                <Icon name={activity.type} size={16} />
              </span>
              <div className="entry-body">
                <div className="entry-meta">
                  <span className="entry-type">{activityTypeName(activity.type)}</span>
                  <span className="num">{dmy(activity.occurred_at)}</span>
                  {showDeal && activity.deal_id && (
                    <Link to={`/acuerdos/${activity.deal_id}`} className="entry-link">
                      {activity.deal_name}
                    </Link>
                  )}
                </div>
                <p className="entry-text">{activity.description}</p>
                {activity.follow_up_date && (
                  <div className="entry-follow">
                    <FollowUpBadge activity={activity} />
                    <DoneBox activity={activity} />
                  </div>
                )}
              </div>
              {!system && <EntryMenu onEdit={() => setEditing(activity)} onDelete={() => setDeleting(activity)} />}
            </li>
          )
        })}
      </ol>
      {editing && (
        <Modal title="Editar actividad" onClose={() => setEditing(null)}>
          <ActivityForm activity={editing} onDone={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <Modal title="¿Eliminar esta actividad?" onClose={() => setDeleting(null)} width={440}>
          <p className="confirm-text">«{deleting.description}». Esta acción no se puede deshacer.</p>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              disabled={remove.isPending}
              onClick={async () => {
                try {
                  await remove.mutateAsync(deleting.id)
                  toast('Actividad eliminada')
                  setDeleting(null)
                } catch {
                  toast('No se pudo eliminar la actividad', 'error')
                }
              }}
            >
              Eliminar
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
