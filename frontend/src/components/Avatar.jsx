// A round badge with a person's initials.

import { initials } from '../lib/format.js'

export default function Avatar({ name, className = 'size-9 text-sm' }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-violet-600 font-bold text-white ${className}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
