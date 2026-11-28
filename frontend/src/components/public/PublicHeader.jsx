// The top bar of the front page, login and registration. All three use this one,
// so it stays exactly where it is when moving between them.

import { NavLink } from 'react-router'
import Brand from './Brand.jsx'
import { PAGE, PRIMARY, SECONDARY } from './styles.js'

// The ring marks the current page without changing the size of the button.
const NAV = 'h-10 px-3 text-sm sm:px-4 aria-[current=page]:ring-2 aria-[current=page]:ring-glow'

export default function PublicHeader() {
  return (
    <header
      className={`${PAGE} flex items-center justify-between gap-3 py-4 sm:py-5 [@media(max-height:780px)]:py-3`}
    >
      <Brand />
      <nav aria-label="Account" className="flex gap-1.5 sm:gap-2">
        <NavLink to="/pricing" className={`${SECONDARY} ${NAV}`}>
          Pricing
        </NavLink>
        <NavLink to="/login" className={`${SECONDARY} ${NAV}`}>
          Log in
        </NavLink>
        <NavLink to="/register" className={`${PRIMARY} ${NAV} max-sm:hidden`}>
          Register your mess
        </NavLink>
      </nav>
    </header>
  )
}
