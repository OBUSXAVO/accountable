import { Link } from 'react-router'

export function NotFoundPage({ what = 'Esta página' }: { what?: string }) {
  return (
    <div className="panel not-found">
      <h1>{what} no existe</h1>
      <p className="muted">
        Puede que se haya eliminado. <Link to="/">Volver al dashboard</Link>
      </p>
    </div>
  )
}
