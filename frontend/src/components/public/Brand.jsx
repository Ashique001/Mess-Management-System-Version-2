// The name and mark on the public pages. The two halves of the plate stand for
// the two meals of the day, lunch and dinner.

import '@fontsource-variable/bricolage-grotesque'
import { Link } from 'react-router'
import { APP_NAME } from '../../lib/brand.js'

export default function Brand({ className = '' }) {
  return (
    <Link
      to="/"
      className={`font-display inline-flex items-center gap-2.5 text-lg font-bold tracking-tight whitespace-nowrap text-white focus-visible:outline-glow ${className}`}
    >
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" aria-hidden="true">
        <circle cx="14" cy="14" r="12.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 5.5a8.5 8.5 0 0 1 0 17Z" className="fill-glow" />
        <path d="M14 5.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" opacity="0.35" />
      </svg>
      {APP_NAME}
    </Link>
  )
}
