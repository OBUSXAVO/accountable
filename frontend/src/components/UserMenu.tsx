import { useRef } from 'react'
import { Link } from 'react-router'
import { useMe } from '../api/queries'
import { leave } from '../auth/session'
import { initials } from '../lib/format'
import { usePopover } from './usePopover'

export function UserMenu() {
  const { data: me } = useMe()
  const { open, setOpen, ref } = usePopover()
  const button = useRef<HTMLButtonElement>(null)
  if (!me) return null
  return (
    // Escape works from the button and from inside the panel, and leaves the focus on the button.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className="user-menu"
      ref={ref}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
    >
      <button
        ref={button}
        type="button"
        className="avatar"
        aria-label={`Tu cuenta: ${me.name}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {initials(me.name)}
      </button>
      {open && (
        <div className="menu">
          <div className="menu-who">
            <b>{me.name}</b>
            {me.name !== me.email && <span className="sub">{me.email}</span>}
          </div>
          <Link to="/ajustes" onClick={() => setOpen(false)}>
            Ajustes
          </Link>
          <button type="button" onClick={() => void leave()}>
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
