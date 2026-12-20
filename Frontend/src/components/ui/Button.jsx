import { ArrowRight } from 'lucide-react'

const variantClasses = {
  primary:
    'bg-[var(--signal)] text-[#0E1220] hover:bg-[var(--signal-deep)] hover:text-white border border-transparent',
  secondary:
    'bg-transparent text-[var(--ink)] border border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]',
  ghost:
    'bg-transparent text-[var(--ink)] border border-transparent hover:bg-[var(--paper-2)]',
  dark:
    'bg-[var(--ink)] text-[var(--paper)] border border-transparent hover:bg-[var(--signal)] hover:text-[#0E1220]',
  danger:
    'bg-[var(--danger)] text-white border border-transparent hover:opacity-90',
  link:
    'bg-transparent text-[var(--ink)] border-0 px-0 py-0 underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--signal)] hover:text-[var(--signal)]'
}

const sizeClasses = {
  sm: 'min-h-9 px-3.5 py-2 text-xs',
  md: 'min-h-11 px-5 py-2.5 text-sm',
  lg: 'min-h-12 px-7 py-3.5 text-sm'
}

export default function Button({
  as = 'button',
  variant = 'primary',
  size = 'md',
  arrow = false,
  className = '',
  children,
  ...props
}) {
  const isLink = variant === 'link'
  const El = as
  return (
    <El
      className={`group inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] font-sans font-semibold tracking-[-0.005em] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-50 ${
        variantClasses[variant] || variantClasses.primary
      } ${isLink ? '' : sizeClasses[size] || sizeClasses.md} ${className}`}
      {...props}
    >
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
    </El>
  )
}
