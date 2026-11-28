import { Building2, CircleCheck, CircleUser, Hourglass, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { ROLE_NAMES } from '../auth/roles.js'
import Avatar from '../components/Avatar.jsx'
import { FormError } from '../components/AuthShell.jsx'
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
import { formatDateTime } from '../lib/format.js'
import { getToken, tokenExpiry } from '../lib/token.js'

const EMPTY = { currentPassword: '', newPassword: '', repeat: '' }

const OWNER_RIGHTS = [
  'Approve, suspend, reactivate and delete messes',
  'Create a mess together with its admin',
  'Set how many active members each mess may have',
  'Set new passwords for mess admins and managers',
]

/** The super admin's profile with the details of the account. */
function OwnerProfile({ user }) {
  const details = [
    ['Role', ROLE_NAMES[user.role]],
    ['Account status', user.active ? 'Active' : 'Disabled'],
    ['Account created', formatDateTime(user.createdAt)],
    ['Last login', formatDateTime(user.lastLoginAt)],
    ['This login ends', formatDateTime(tokenExpiry(getToken()))],
    ['Access', 'All messes on the platform'],
  ]
  return (
    <Card padding="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={user.name} className="size-16 text-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold wrap-anywhere">{user.name}</p>
          <p className="text-sm wrap-anywhere text-slate-500">{user.email}</p>
        </div>
        <Tag tone="green">{ROLE_NAMES[user.role]}</Tag>
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function PlatformSummary() {
  const stats = useApi('/platform/stats')
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-500">YOUR PLATFORM</h2>
        <Link to="/dashboard" className="text-sm font-semibold text-blue-700 hover:underline">
          Open dashboard
        </Link>
      </div>
      <Loaded query={stats}>
        {({ messes, activeMembers }) => (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
            <StatCard icon={Building2} label="MESSES" value={messes.total} />
            <StatCard icon={CircleCheck} label="ACTIVE" value={messes.active} tone="green" />
            <StatCard icon={Hourglass} label="PENDING" value={messes.pending} tone="amber" />
            <StatCard icon={Users} label="MEMBERS" value={activeMembers} tone="blue" />
          </div>
        )}
      </Loaded>
    </section>
  )
}

function Rights() {
  return (
    <Card padding="p-5">
      <SectionTitle>WHAT YOU CAN DO</SectionTitle>
      <ul className="space-y-3 text-sm">
        {OWNER_RIGHTS.map((right) => (
          <li key={right} className="flex gap-2.5">
            <ShieldCheck className="size-4.5 shrink-0 text-blue-600" aria-hidden="true" />
            {right}
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-slate-200 pt-3 text-[13px] text-slate-500">
        A mess&rsquo;s meals and money stay private: the platform screens do not show them.
      </p>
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
  const { user } = useAuth()
  const isOwner = user.role === 'superadmin'

  return (
    // In the middle of the space beside the menu.
    <div
      className={`mx-auto flex min-h-[calc(100dvh-11rem)] w-full flex-col justify-center gap-4.5 nav:min-h-[calc(100dvh-7.5rem)] ${isOwner ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      <PageHeader icon={CircleUser} title="MY ACCOUNT" centered />
      {isOwner ? (
        <>
          <OwnerProfile user={user} />
          <PlatformSummary />
          <div className="grid items-start gap-4.5 sm:grid-cols-2">
            <PasswordForm />
            <Rights />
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
    </div>
  )
}
