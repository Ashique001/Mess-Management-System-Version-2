// What each role sees. The server enforces the permissions; this only decides
// what to show.

import {
  Building2,
  CalendarDays,
  ChartColumn,
  CircleUser,
  LayoutDashboard,
  Settings,
  ShoppingCart,
  UserCog,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'

export const ROLE_NAMES = {
  superadmin: 'Super admin',
  admin: 'Mess admin',
  manager: 'Manager',
  member: 'Member',
}

const MONTHLY = { to: '/monthly', icon: CalendarDays, label: 'Monthly Overview' }

const MESS_PAGES = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/members', icon: Users, label: 'Members' },
  { to: '/deposits', icon: Wallet, label: 'Deposits' },
  { to: '/market', icon: ShoppingCart, label: 'Market' },
  { to: '/meals', icon: UtensilsCrossed, label: 'Meals' },
  MONTHLY,
  { to: '/reports', icon: ChartColumn, label: 'Reports' },
]

const ADMIN_PAGES = [
  { to: '/team', icon: UserCog, label: 'Team' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

const PLATFORM_PAGES = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/platform', icon: Building2, label: 'Messes' },
]

const ACCOUNT = { to: '/account', icon: CircleUser, label: 'My Account' }

const NAVIGATION = {
  superadmin: [...PLATFORM_PAGES, ACCOUNT],
  admin: [...MESS_PAGES, ...ADMIN_PAGES, ACCOUNT],
  manager: [...MESS_PAGES, ACCOUNT],
  // Members who log in with the shared password only look.
  member: [MONTHLY, ACCOUNT],
}

export const navigationFor = (role) => NAVIGATION[role] ?? [ACCOUNT]
