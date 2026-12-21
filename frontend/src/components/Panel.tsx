import type { ReactNode } from 'react'

export function Panel({
  title,
  aside,
  className = '',
  children,
  ...rest
}: {
  title?: ReactNode
  aside?: ReactNode
  className?: string
  children?: ReactNode
  'aria-label'?: string
}) {
  return (
    <section className={`panel ${className}`} {...rest}>
      {(title || aside) && (
        <div className="panel-head">
          {title && <h2>{title}</h2>}
          {aside && <div className="sub">{aside}</div>}
        </div>
      )}
      {children}
    </section>
  )
}
