import { Fragment } from 'react'
import { DEVELOPERS } from '../../lib/brand.js'

const TONES = {
  dark: { text: 'text-indigo-100/70', link: 'text-white focus-visible:outline-glow' },
  light: { text: 'text-slate-600', link: 'text-brand focus-visible:outline-brand' },
}

/** "Developed by …", with a link to each developer's GitHub profile. */
export default function Credits({ tone = 'light', className = '' }) {
  const colors = TONES[tone]
  return (
    <p className={`text-center text-[13px] ${colors.text} ${className}`}>
      Developed by{' '}
      {DEVELOPERS.map((developer, index) => (
        <Fragment key={developer.url}>
          {index > 0 && ' and '}
          <a
            href={developer.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`font-semibold underline underline-offset-4 ${colors.link}`}
          >
            {developer.name}
          </a>
        </Fragment>
      ))}
    </p>
  )
}
