export default function SectionHeader({
  kicker,
  title,
  accentWord,
  description,
  align = 'left',
  dark = false,
  className = ''
}) {
  return (
    <div className={`${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl'} ${className}`}>
      {kicker && (
        <p className={`font-mono-label mb-3 flex items-center gap-2.5 ${align === 'center' ? 'justify-center' : ''} text-[var(--signal)]`}>
          <span className="inline-block h-[6px] w-[6px] rounded-full bg-[var(--signal)]" aria-hidden="true" />
          <span>{kicker}</span>
        </p>
      )}
      <h2
        className={`font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.0] tracking-[-0.03em] ${
          dark ? 'text-[var(--dark-fg)]' : 'text-[var(--ink)]'
        }`}
      >
        {title}
        {accentWord && (
          <>
            {' '}
            <span className="font-serif-accent font-normal text-[1.06em]">{accentWord}</span>
          </>
        )}
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-7 ${dark ? 'text-[var(--dark-soft)]' : 'text-[var(--ink-soft)]'}`}>
          {description}
        </p>
      )}
    </div>
  )
}
