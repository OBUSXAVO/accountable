import { NavLink, useLocation } from 'react-router'
import { usePopover } from './usePopover'

/** A tab of the top bar that opens a menu of pages. Without pages there is no tab. */
export function NavMenu({ label, pages }: { label: string; pages: { to: string; label: string }[] }) {
  const { pathname } = useLocation()
  const { open, setOpen, ref, button, onKeyDown } = usePopover()
  if (pages.length === 0) return null
  const here = pages.some(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="nav-menu" ref={ref} onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        className={here ? 'tab on' : 'tab'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && (
        <div className="menu">
          {pages.map((page) => (
            <NavLink key={page.to} to={page.to} onClick={() => setOpen(false)}>
              {page.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}
