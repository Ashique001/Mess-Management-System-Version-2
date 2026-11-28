// The mess admin's view of the mess: its status and limits, its details and who
// can log in.

import { Building2, Settings as SettingsIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext.jsx'
import { ROLE_NAMES } from '../../auth/roles.js'
import Avatar from '../../components/Avatar.jsx'
import { FormError } from '../../components/AuthShell.jsx'
import CenteredPage from '../../components/CenteredPage.jsx'
import DetailsCard from '../../components/DetailsCard.jsx'
import { useFeedback } from '../../components/Feedback.jsx'
import MessStatusTag from '../../components/MessStatusTag.jsx'
import { Loaded } from '../../components/State.jsx'
import { Button, Card, Field, Input, PageHeader, SectionTitle, Tag } from '../../components/ui.jsx'
import { useApi } from '../../hooks/useApi.js'
import { useForm } from '../../hooks/useForm.js'
import { useSubmit } from '../../hooks/useSubmit.js'
import { api } from '../../lib/api.js'
import { formatDate, toIso } from '../../lib/format.js'

// The same limit as the server's.
const MAX_MANAGERS = 10

const STATUS_TEXT = {
  active: 'Active',
  pending: 'Waiting for approval',
  suspended: 'Suspended',
}

/** How much of a limit is used, as text and a bar. */
function Usage({ label, used, limit }) {
  const percent = used === undefined ? 0 : Math.min(100, (used / limit) * 100)
  return (
    <div>
      <div className="mb-1.5 flex justify-between gap-3 text-sm">
        <span className="text-slate-500">{label}</span>
        <span className="font-semibold tabular-nums">
          {used ?? '…'} of {limit}
        </span>
      </div>
      <svg width="100%" height="8" className="block overflow-hidden rounded-full" aria-hidden="true">
        <rect width="100%" height="8" className="fill-blue-100" />
        <rect
          width={`${percent}%`}
          height="8"
          rx="4"
          className={percent >= 100 ? 'fill-red-600' : 'fill-blue-600'}
        />
      </svg>
    </div>
  )
}

function Overview({ mess, members, users }) {
  const activeMembers = members?.filter((m) => m.active).length
  const managers = users?.filter((u) => u.role === 'manager').length
  const admin = users?.find((u) => u.role === 'admin')

  return (
    <DetailsCard
      picture={
        <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Building2 className="size-8" aria-hidden="true" />
        </span>
      }
      title={mess.name}
      subtitle={mess.address || 'No address added yet'}
      tag={<MessStatusTag status={mess.status} />}
      details={[
        ['Status', STATUS_TEXT[mess.status]],
        ['Registered on', formatDate(toIso(new Date(mess.createdAt)))],
        ['Phone', mess.phone || '—'],
        ['Mess admin', admin?.name ?? '…'],
        ['All members', members?.length ?? '…'],
        ['Inactive members', members ? members.length - activeMembers : '…'],
      ]}
    >
      <div className="mt-5 grid gap-x-8 gap-y-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
        <Usage label="Active members" used={activeMembers} limit={mess.memberLimit} />
        <Usage label="Managers" used={managers} limit={MAX_MANAGERS} />
      </div>
      <p className="mt-3 text-[13px] text-slate-500">
        Ask the platform owner if your mess needs room for more active members.
      </p>
    </DetailsCard>
  )
}

function DetailsForm() {
  const { mess, setMess } = useAuth()
  const { notify } = useFeedback()
  const form = useForm({ name: mess.name, address: mess.address, phone: mess.phone })
  const { submit, busy, error } = useSubmit(async () => {
    setMess(await api.put('/mess', form.values))
    notify('Mess details saved.')
  })

  return (
    <Card as="form" onSubmit={submit} noValidate padding="p-5">
      <SectionTitle>MESS DETAILS</SectionTitle>
      <FormError>{error}</FormError>
      <Field label="Mess name:">
        <Input maxLength={100} {...form.bind('name')} />
      </Field>
      <Field label="Address:">
        <Input maxLength={200} {...form.bind('address')} />
      </Field>
      <Field label="Phone:">
        <Input type="tel" maxLength={20} {...form.bind('phone')} />
      </Field>
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save details'}
      </Button>
    </Card>
  )
}

function People({ query }) {
  return (
    <Card padding="p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-500">WHO CAN LOG IN</h2>
        <Link to="/team" className="text-sm font-semibold text-blue-700 hover:underline">
          Manage team
        </Link>
      </div>
      <Loaded query={query}>
        {({ items }) => (
          <ul className="divide-y divide-slate-100">
            {items.map((user) => (
              <li key={user.id} className="flex items-center gap-3 py-2.5">
                <Avatar name={user.name} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold wrap-anywhere">{user.name}</p>
                  <p className="text-xs wrap-anywhere text-slate-500">{user.email}</p>
                </div>
                <Tag tone={user.active ? 'green' : 'red'}>
                  {user.active ? ROLE_NAMES[user.role] : 'Disabled'}
                </Tag>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </Card>
  )
}

export default function Settings() {
  const { mess } = useAuth()
  const members = useApi('/members')
  const team = useApi('/team')

  return (
    <CenteredPage>
      <PageHeader icon={SettingsIcon} title="MESS SETTINGS" centered />
      <Overview mess={mess} members={members.data?.items} users={team.data?.items} />
      <div className="grid items-start gap-4.5 sm:grid-cols-2">
        <DetailsForm />
        <People query={team} />
      </div>
    </CenteredPage>
  )
}
