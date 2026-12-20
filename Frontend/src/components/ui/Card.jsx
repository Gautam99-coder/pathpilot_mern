const variants = {
  flat: 'border border-[var(--line)] bg-transparent',
  raised: 'border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-paper)]',
  paper: 'border border-[var(--line)] bg-[var(--paper-2)]',
  dark: 'border border-[var(--dark-line)] bg-[var(--dark-surface)] text-[var(--dark-fg)]'
}

export default function Card({ variant = 'raised', padding = 'p-6', className = '', children, ...props }) {
  return (
    <div
      className={`rounded-[10px] ${variants[variant] || variants.raised} ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
