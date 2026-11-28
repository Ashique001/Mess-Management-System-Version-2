import { Fragment } from 'react'
import { DEVELOPERS } from '../../lib/brand.js'

/** "Developed by …", with a link to each developer's GitHub profile. */
export default function Credits({ className = '' }) {
  return (
    <p className={`text-center text-[13px] text-indigo-100/70 ${className}`}>
      Developed by{' '}
      {DEVELOPERS.map((developer, index) => (
        <Fragment key={developer.url}>
          {index > 0 && ' and '}
          <a
            href={developer.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white underline underline-offset-4 focus-visible:outline-glow"
          >
            {developer.name}
          </a>
        </Fragment>
      ))}
    </p>
  )
}
