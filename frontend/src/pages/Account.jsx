// The logged-in person's account. The super admin and a mess admin also see
// details of the account, a summary of what they look after and their rights.

import {
  Building2,
  CircleCheck,
  CircleUser,
  Hourglass,
  ShieldCheck,
  UserCog,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { ROLE_NAMES } from '../auth/roles.js'
import Avatar from '../components/Avatar.jsx'
import { FormError } from '../components/AuthShell.jsx'
import CenteredPage from '../components/CenteredPage.jsx'
import DetailsCard from '../components/DetailsCard.jsx'
import { useFeedback } from '../components/Feedback.jsx'
import { Loaded } from '../components/State.jsx'
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  SectionTitle,
  StatCard,
  Tag,
} from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { useForm } from '../hooks/useForm.js'
import { useSubmit } from '../hooks/useSubmit.js'
import { formatDateTime, formatMoney } from '../lib/format.js'
import { getToken, tokenExpiry } from '../lib/token.js'

const EMPTY = { currentPassword: '', newPassword: '', repeat: '' }

// The server enforces these; the lists only explain them.
const RIGHTS = {
  superadmin: {
    list: [
      'Approve, suspend, reactivate and delete messes',
      'Create a mess together with its admin',
      'Set how many active members each mess may have',
      'Set new passwords for mess admins and managers',
    ],
    note: 'A mess’s meals and money stay private: the platform screens do not show them.',
  },
  admin: {
    list: [
      'Add, change and remove members',
      'Record deposits, market expenses and daily meals',
      'See the monthly overview and settlement reports',
      'Add, disable and remove managers',
      'Change the mess name, address and phone',
    ],
    note: 'The platform owner approves your mess and sets its member limit.',
  },
}

function Profile({ user, mess }) {
  const details = [
    ['Role', ROLE_NAMES[user.role]],
    ['Account status', user.active ? 'Active' : 'Disabled'],
    ['Account created', formatDateTime(user.createdAt)],
    ['Last login', formatDateTime(user.lastLoginAt)],
    ['This login ends', formatDateTime(tokenExpiry(getToken()))],
    mess ? ['Mess', mess.name] : ['Access', 'All messes on the platform'],
  ]
  return (
    <DetailsCard
      picture={<Avatar name={user.name} className="size-16 text-xl" />}
      title={user.name}
      subtitle={user.email}
      tag={<Tag tone="green">{ROLE_NAMES[user.role]}</Tag>}
      details={details}
    />
  )
}

function Summary({ title, children }) {
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-500">{title}</h2>
        <Link to="/dashboard" className="text-sm font-semibold text-blue-700 hover:underline">
          Open dashboard
        </Link>
      </div>
      {children}
    </section>
  )
}

const SUMMARY_GRID = 'grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5'

function PlatformSummary() {
  const stats = useApi('/platform/stats')
  return (
    <Summary title="YOUR PLATFORM">
      <Loaded query={stats}>
        {({ messes, activeMembers }) => (
          <div className={SUMMARY_GRID}>
            <StatCard icon={Building2} label="MESSES" value={messes.total} />
            <StatCard icon={CircleCheck} label="ACTIVE" value={messes.active} tone="green" />
            <StatCard icon={Hourglass} label="PENDING" value={messes.pending} tone="amber" />
            <StatCard icon={Users} label="MEMBERS" value={activeMembers} tone="blue" />
          </div>
        )}
      </Loaded>
    </Summary>
  )
}

function MessSummary() {
  const report = useApi('/reports/dashboard')
  const team = useApi('/team')
  const managers = team.data?.items.filter((u) => u.role === 'manager').length
  return (
    <Summary title="YOUR MESS">
      <Loaded query={report}>
        {({ activeMembers, totalMeals, rate }) => (
          <div className={SUMMARY_GRID}>
            <StatCard icon={Users} label="MEMBERS" value={activeMembers} tone="blue" />
            <StatCard icon={UserCog} label="MANAGERS" value={managers ?? '…'} />
            <StatCard icon={UtensilsCrossed} label="MEALS" value={totalMeals} tone="amber" />
            <StatCard icon={Zap} label="MEAL RATE" value={formatMoney(rate)} tone="green" />
          </div>
        )}
      </Loaded>
    </Summary>
  )
}

function Rights({ list, note }) {
  return (
    <Card padding="p-5">
      <SectionTitle>WHAT YOU CAN DO</SectionTitle>
      <ul className="space-y-3 text-sm">
        {list.map((right) => (
          <li key={right} className="flex gap-2.5">
            <ShieldCheck className="size-4.5 shrink-0 text-blue-600" aria-hidden="true" />
            {right}
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-slate-200 pt-3 text-[13px] text-slate-500">{note}</p>
    </Card>
  )
}

function PasswordForm() {
  const { changePassword } = useAuth()
  const { notify } = useFeedback()
  const form = useForm(EMPTY)
  const { submit, busy, error } = useSubmit(async () => {
    const { repeat, ...input } = form.values
    if (input.newPassword !== repeat) throw new Error('The two new passwords are not the same.')
    await changePassword(input)
    form.reset()
    notify('Password changed. Other devices have been logged out.')
  })

  return (
    <Card as="form" onSubmit={submit} noValidate padding="p-5">
      <SectionTitle>CHANGE PASSWORD</SectionTitle>
      <FormError>{error}</FormError>
      <Field label="Current password:">
        <Input type="password" autoComplete="current-password" {...form.bind('currentPassword')} />
      </Field>
      <Field label="New password (8+ characters):">
        <Input type="password" autoComplete="new-password" {...form.bind('newPassword')} />
      </Field>
      <Field label="Repeat new password:">
        <Input type="password" autoComplete="new-password" {...form.bind('repeat')} />
      </Field>
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Change password'}
      </Button>
    </Card>
  )
}

export default function Account() {
  const { user, mess } = useAuth()
  const rights = RIGHTS[user.role]

  return (
    <CenteredPage width={rights ? 'max-w-3xl' : 'max-w-lg'}>
      <PageHeader icon={CircleUser} title="MY ACCOUNT" centered />
      {rights ? (
        <>
          <Profile user={user} mess={mess} />
          {user.role === 'superadmin' ? <PlatformSummary /> : <MessSummary />}
          <div className="grid items-start gap-4.5 sm:grid-cols-2">
            <PasswordForm />
            <Rights {...rights} />
          </div>
        </>
      ) : (
        <>
          <Card className="text-center">
            <p className="font-bold">{user.name}</p>
            <p className="text-sm wrap-anywhere text-slate-500">
              {user.email} · {ROLE_NAMES[user.role]}
            </p>
          </Card>
          <PasswordForm />
        </>
      )}
    </CenteredPage>
  )
}
