import { NavLink } from 'react-router'
import { GlobalSearch } from './GlobalSearch'
import { UserMenu } from './UserMenu'

const TABS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/organizaciones', label: 'Organizaciones' },
  { to: '/contactos', label: 'Contactos' },
  { to: '/acuerdos', label: 'Acuerdos' },
  { to: '/pipeline', label: 'Pipeline' },
  { to: '/productos', label: 'Productos' },
]

export function TopBar() {
  return (
    <header className="topbar">
      <NavLink to="/" className="logo" aria-label="Accountable, ir al dashboard">
        <img src="/logo.jpg" alt="" width={30} height={30} />
        <span className="logo-name">Accountable</span>
      </NavLink>
      <nav className="tabs" aria-label="Secciones">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={({ isActive }) => (isActive ? 'tab on' : 'tab')}>
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <GlobalSearch />
      <UserMenu />
    </header>
  )
}
