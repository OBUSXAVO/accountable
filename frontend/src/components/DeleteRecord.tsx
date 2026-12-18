import { useDeleteImpact, useDeleteRecord } from '../api/queries'
import type { RecordKind } from '../api/types'
import { ConfirmDelete } from './ConfirmDelete'
import { useToast } from './Toast'

const DONE: Record<RecordKind, string> = {
  organizations: 'Organización eliminada',
  contacts: 'Contacto eliminado',
  deals: 'Acuerdo eliminado',
}

/** Confirmation dialog with the cascade counts, then the delete itself. */
export function DeleteRecord({
  kind,
  id,
  name,
  onClose,
  onDeleted,
}: {
  kind: RecordKind
  id: number
  name: string
  onClose: () => void
  onDeleted?: () => void
}) {
  const impact = useDeleteImpact(kind, id)
  const remove = useDeleteRecord(kind)
  const toast = useToast()

  return (
    <ConfirmDelete
      name={name}
      impact={impact.data}
      loading={impact.isPending}
      busy={remove.isPending}
      onClose={onClose}
      onConfirm={async () => {
        try {
          await remove.mutateAsync(id)
          toast(DONE[kind])
          onClose()
          onDeleted?.()
        } catch (error) {
          toast(error instanceof Error ? error.message : 'No se pudo eliminar', 'error')
        }
      }}
    />
  )
}
