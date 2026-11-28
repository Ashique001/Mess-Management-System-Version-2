// The name and mark on the public pages.

import '@fontsource-variable/bricolage-grotesque'
import { Link } from 'react-router'
import { APP_NAME } from '../../lib/brand.js'
import BrandMark from '../BrandMark.jsx'

export default function Brand({ className = '' }) {
  return (
    <Link
      to="/"
      className={`font-display inline-flex items-center gap-2 text-base sm:gap-2.5 sm:text-lg font-bold tracking-tight whitespace-nowrap text-white focus-visible:outline-glow ${className}`}
    >
      <BrandMark />
      <span className="max-[23rem]:sr-only">{APP_NAME}</span>
    </Link>
  )
}
