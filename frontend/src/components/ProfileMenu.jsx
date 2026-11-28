// Who is logged in, at the right of the top bar. Opening it shows the account
// link and "Log out". It uses the browser's popover, which closes on Escape or a
// click elsewhere.

import { ChevronDown, CircleUser, LogOut } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { ROLE_NAMES } from '../auth/roles.js'
import Avatar from './Avatar.jsx'

const ITEM = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold'

export default function ProfileMenu() {
  const { user, mess, logout } = useAuth()
  const menuRef = useRef(null)
  const role = ROLE_NAMES[user.role]

  return (
    <>
      <button
        type="button"
        popoverTarget="profile-menu"
        className="ml-auto flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left hover:bg-slate-800 sm:px-2.5"
      >
        <Avatar name={user.name} />
        <span className="min-w-0 leading-tight">
          <span className="block max-w-56 truncate text-sm font-semibold text-white max-sm:sr-only">
            {user.name}
          </span>
          <span className="block max-w-24 truncate text-xs text-slate-400 sm:max-w-56">
            {role}
            {mess && <span className="max-sm:hidden">, {mess.name}</span>}
          </span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
      </button>

      <div
        id="profile-menu"
        ref={menuRef}
        popover="auto"
        className="inset-auto top-15 right-3 m-0 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white p-2 text-slate-900 shadow-xl"
      >
        <div className="border-b border-slate-200 px-3 pt-1.5 pb-3">
          <p className="font-bold wrap-anywhere">{user.name}</p>
          <p className="text-[13px] wrap-anywhere text-slate-500">{user.email}</p>
          <p className="mt-2 text-[13px] wrap-anywhere">
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
              {role}
            </span>
            {mess && <span className="ml-2 text-slate-600">{mess.name}</span>}
          </p>
        </div>
        <div className="pt-1.5">
          <Link
            to="/account"
            className={`${ITEM} hover:bg-slate-100`}
            onClick={() => menuRef.current.hidePopover()}
          >
            <CircleUser className="size-4.5" aria-hidden="true" />
            My Account
          </Link>
          <button type="button" className={`${ITEM} text-red-600 hover:bg-red-50`} onClick={logout}>
            <LogOut className="size-4.5" aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </>
  )
}
