import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import { TopBar } from './TopBar'

export function Layout() {
  return (
    <div className="shell">
      <TopBar />
      <main>
        <Outlet />
      </main>
    </div>
  )
}

export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children && <div className="page-actions">{children}</div>}
    </div>
  )
}

export function Loading() {
  return <p className="muted loading">Cargando…</p>
}

export function LoadError({ message }: { message?: string }) {
  return (
    <div className="panel load-error" role="alert">
      <h2>No se pudieron cargar los datos</h2>
      <p className="muted">{message ?? 'Comprueba que el servidor está en marcha y recarga la página.'}</p>
    </div>
  )
}
