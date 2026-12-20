import { forwardRef } from 'react'

export const Input = forwardRef(function Input(
  { label, error, hint, variant = 'box', id, className = '', ...props },
  ref
) {
  const fieldClass =
    variant === 'underline'
      ? 'input-underline'
      : 'input-modern'

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="font-mono-label mb-1.5 block text-[var(--ink-soft)]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={`${fieldClass} ${error ? 'border-[var(--danger)]' : ''} ${className}`}
        aria-invalid={Boolean(error) || undefined}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="mt-1.5 text-xs text-[var(--ink-soft)]">{hint}</p>
      )}
    </div>
  )
})

export const Textarea = forwardRef(function Textarea(
  { label, error, id, className = '', rows = 3, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="font-mono-label mb-1.5 block text-[var(--ink-soft)]">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        className={`input-modern ${error ? 'border-[var(--danger)]' : ''} ${className}`}
        aria-invalid={Boolean(error) || undefined}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  )
})

export const Select = forwardRef(function Select(
  { label, error, id, className = '', children, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="font-mono-label mb-1.5 block text-[var(--ink-soft)]">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={`input-modern ${error ? 'border-[var(--danger)]' : ''} ${className}`}
        aria-invalid={Boolean(error) || undefined}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  )
})

export default Input
