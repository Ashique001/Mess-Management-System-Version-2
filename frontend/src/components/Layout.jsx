import { LogOut, Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { navigationFor } from '../auth/roles.js'
import { APP_NAME } from '../lib/brand.js'
import { currentMonth, monthLabel } from '../lib/month.js'
import BrandMark from './BrandMark.jsx'
import ProfileMenu from './ProfileMenu.jsx'

// These pages use all the space; the others stop growing on very wide screens.
const FULL_WIDTH = ['/account', '/settings']

// These pages have their own month or date selector.
const DATED = ['/deposits', '/market', '/meals', '/monthly', '/reports']

const navClass = ({ isActive }) =>
  `flex min-h-12 items-center gap-3.5 px-5 font-semibold [@media(max-height:640px)]:min-h-9 ${
    isActive ? 'bg-blue-600 text-white' : 'text-slate-200 hover:bg-slate-800'
  }`

export default function Layout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const hasSelector =
    DATED.includes(pathname) || (pathname === '/dashboard' && user.role !== 'superadmin')
  // The path on which the menu was opened: moving elsewhere closes it.
  const [openOn, setOpenOn] = useState(null)
  const menuOpen = openOn === pathname
  const closeMenu = () => setOpenOn(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => event.key === 'Escape' && setOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-800 bg-slate-900 px-3 nav:gap-4 nav:px-5">
        <button
          type="button"
          className="flex size-10 flex-none items-center justify-center rounded-lg bg-slate-800 text-white nav:hidden"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="sidebar"
          onClick={() => setOpenOn(menuOpen ? null : pathname)}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 text-[15px] font-bold text-white sm:text-lg nav:text-xl"
        >
          <BrandMark />
          <span className="truncate max-[26rem]:sr-only">{APP_NAME}</span>
        </Link>
        <ProfileMenu />
      </header>

      <aside
        id="sidebar"
        className={`fixed top-16 bottom-0 left-0 z-20 flex w-60 flex-col bg-slate-900 transition-[translate,visibility] duration-200 ${
          menuOpen ? '' : 'max-nav:invisible max-nav:-translate-x-full'
        }`}
      >
        {/* From tablets up no scroll bar is shown. On very short screens the
            links can still be scrolled, and "Log out" stays in view. */}
        <nav
          aria-label="Main"
          className="flex min-h-0 flex-1 flex-col overflow-y-auto py-1.5 md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden"
        >
          {navigationFor(user.role).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass} onClick={closeMenu}>
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="flex min-h-12 shrink-0 items-center gap-3.5 border-t border-slate-800 px-5 font-semibold text-red-300 hover:bg-slate-800"
          onClick={logout}
        >
          <LogOut className="size-5 shrink-0" aria-hidden="true" />
          Log out
        </button>
      </aside>
      {menuOpen && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 z-15 bg-slate-900/50 nav:hidden"
          onClick={closeMenu}
        />
      )}

      <main className="min-h-screen px-3.5 pt-20 pb-24 nav:pt-22 nav:pr-6 nav:pb-8 nav:pl-66">
        <div
          className={`mx-auto flex flex-col gap-4.5 ${FULL_WIDTH.includes(pathname) ? '' : 'max-w-[1400px]'}`}
        >
          {!hasSelector && (
            <p className="-mb-2.5 text-right text-[13px] font-semibold text-slate-500">
              Current month: {monthLabel(currentMonth())}
            </p>
          )}
          <Outlet />
        </div>
      </main>
    </>
  )
}
