import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-[#042f1f] hover:bg-accent-strong hover:text-white disabled:opacity-60',
  secondary:
    'border border-border bg-surface-raised text-muted-foreground hover:bg-surface-overlay hover:text-foreground disabled:opacity-60',
  ghost: 'text-muted hover:bg-surface-overlay hover:text-foreground disabled:opacity-60',
  danger:
    'border border-red-600/90 bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-100 dark:hover:bg-red-500/20',
}

const sizeClass: Record<ButtonSize, string> = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm font-medium',
  lg: 'px-4 py-3.5 text-sm font-bold uppercase tracking-wide',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed',
        variant === 'danger' ? 'focus-visible:outline-red-600 dark:focus-visible:outline-red-400' : 'focus-visible:outline-accent',
        variantClass[variant],
        sizeClass[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
