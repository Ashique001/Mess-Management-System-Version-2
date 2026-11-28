// The MessTract mark: a plate whose two halves stand for lunch and dinner.

export default function BrandMark({ className = 'size-7' }) {
  return (
    <svg viewBox="0 0 28 28" className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="14" cy="14" r="12.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M14 5.5a8.5 8.5 0 0 1 0 17Z" className="fill-glow" />
      <path d="M14 5.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" opacity="0.35" />
    </svg>
  )
}
