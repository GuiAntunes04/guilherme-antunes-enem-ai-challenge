import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: ReactNode
  className?: string
}

export function PageHeader({ eyebrow, title, description, className }: PageHeaderProps) {
  return (
    <header className={cn('max-w-3xl', className)}>
      {eyebrow && <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">{eyebrow}</p>}
      <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h1>
      {description && <div className="mt-1.5 text-sm leading-relaxed text-muted">{description}</div>}
    </header>
  )
}
