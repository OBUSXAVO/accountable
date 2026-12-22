import type { DeleteImpact } from '../api/types'
import { Button } from './Button'
import { Modal } from './Modal'

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function impactText(impact: DeleteImpact): string {
  const parts = [
    impact.contacts ? plural(impact.contacts, 'contacto', 'contactos') : null,
    impact.deals ? plural(impact.deals, 'acuerdo', 'acuerdos') : null,
    impact.activities ? plural(impact.activities, 'actividad', 'actividades') : null,
  ].filter(Boolean) as string[]
  if (parts.length === 0) return 'No hay registros vinculados que se vayan a eliminar.'
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`
  const total = impact.contacts + impact.deals + impact.activities
  return `También se ${total === 1 ? 'eliminará' : 'eliminarán'} ${list}.`
}

export function ConfirmDelete({
  name,
  impact,
  loading,
  busy,
  onConfirm,
  onClose,
}: {
  name: string
  impact: DeleteImpact | undefined
  loading?: boolean
  busy?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  if (impact?.blocked)
    return (
      <Modal title={`¿Eliminar «${name}»?`} onClose={onClose} width={460}>
        <p className="confirm-text">{impact.blocked}</p>
        <div className="form-actions">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </Modal>
    )
  return (
    <Modal title={`¿Eliminar «${name}»?`} onClose={onClose} width={460}>
      <p className="confirm-text">
        {loading || !impact ? 'Calculando qué se eliminará…' : impactText(impact)} Esta acción no se puede deshacer.
      </p>
      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading || busy || !impact}>
          Eliminar
        </Button>
      </div>
    </Modal>
  )
}
