// The mess admin's view of the mess: its limits and its details.

import { Building2, Settings as SettingsIcon } from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.jsx'
import { FormError } from '../../components/AuthShell.jsx'
import DetailsCard from '../../components/DetailsCard.jsx'
import { useFeedback } from '../../components/Feedback.jsx'
import MessStatusTag from '../../components/MessStatusTag.jsx'
import { Button, Card, Field, Input, PageHeader, SectionTitle } from '../../components/ui.jsx'
import { useApi } from '../../hooks/useApi.js'
import { useForm } from '../../hooks/useForm.js'
import { useSubmit } from '../../hooks/useSubmit.js'
import { api } from '../../lib/api.js'
import { formatDate, toIso } from '../../lib/format.js'

// The same limit as the server's.
const MAX_MANAGERS = 10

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

function Overview({ mess }) {
  const members = useApi('/members')
  const team = useApi('/team')

  return (
    <DetailsCard
      picture={
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Building2 className="size-7" aria-hidden="true" />
        </span>
      }
      title={mess.name}
      subtitle={mess.address}
      tag={<MessStatusTag status={mess.status} />}
      details={[['Registered on', formatDate(toIso(new Date(mess.createdAt)))]]}
    >
      <div className="mt-5 grid gap-x-10 gap-y-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
        <Usage
          label="Active members"
          used={members.data?.items.filter((m) => m.active).length}
          limit={mess.memberLimit}
        />
        <Usage
          label="Managers"
          used={team.data?.items.filter((u) => u.role === 'manager').length}
          limit={MAX_MANAGERS}
        />
      </div>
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
    <Card as="form" onSubmit={submit} noValidate padding="p-5 sm:p-6">
      <SectionTitle>MESS DETAILS</SectionTitle>
      <FormError>{error}</FormError>
      <div className="grid gap-x-4 wide:grid-cols-3">
        <Field label="Mess name:">
          <Input maxLength={100} {...form.bind('name')} />
        </Field>
        <Field label="Address:">
          <Input maxLength={200} {...form.bind('address')} />
        </Field>
        <Field label="Phone:">
          <Input type="tel" maxLength={20} {...form.bind('phone')} />
        </Field>
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save details'}
      </Button>
    </Card>
  )
}

export default function Settings() {
  const { mess } = useAuth()

  return (
    <>
      <PageHeader icon={SettingsIcon} title="MESS SETTINGS" />
      <Overview mess={mess} />
      <DetailsForm />
    </>
  )
}
