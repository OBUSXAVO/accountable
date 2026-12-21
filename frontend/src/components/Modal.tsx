import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Button'

/**
 * A modal dialog on the native <dialog> element: focus trap, Escape and closing on a
 * click outside (closedby="any") come for free.
 */
export function Modal({
  title,
  onClose,
  children,
  width = 520,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  width?: number
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const focused = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  // showModal() puts focus on the first focusable element, the close button. A form
  // starts on its first field instead, even when the field appears after "Cargando…".
  useEffect(() => {
    if (focused.current) return
    const field = ref.current?.querySelector<HTMLElement>('input, select, textarea')
    if (field) {
      field.focus()
      focused.current = true
    }
  })

  return (
    <dialog
      ref={ref}
      className="modal"
      style={{ width }}
      aria-labelledby="modal-title"
      closedby="any"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <IconButton icon="close" label="Cerrar" onClick={onClose} />
      </div>
      {children}
    </dialog>
  )
}
