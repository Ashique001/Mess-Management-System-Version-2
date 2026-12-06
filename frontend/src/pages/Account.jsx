// The logged-in person's account: who they are and their password.

import { CircleUser } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'
import { ROLE_NAMES } from '../auth/roles.js'
import Avatar from '../components/Avatar.jsx'
import MemberOverview from '../components/MemberOverview.jsx'
import { FormError } from '../components/AuthShell.jsx'
import DetailsCard from '../components/DetailsCard.jsx'
import { useFeedback } from '../components/Feedback.jsx'
import { Button, Card, Field, Input, PageHeader, SectionTitle, Tag } from '../components/ui.jsx'
import { useForm } from '../hooks/useForm.js'
import { useSubmit } from '../hooks/useSubmit.js'
import { api } from '../lib/api.js'
import { formatDate, formatDateTime, toIso } from '../lib/format.js'

const EMPTY = { currentPassword: '', newPassword: '', repeat: '' }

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
    <Card as="form" onSubmit={submit} noValidate padding="p-5 sm:p-6">
      <SectionTitle>CHANGE PASSWORD</SectionTitle>
      <FormError>{error}</FormError>
      <div className="grid gap-x-4 wide:grid-cols-3">
        <Field label="Current password:">
          <Input
            type="password"
            autoComplete="current-password"
            {...form.bind('currentPassword')}
          />
        </Field>
        <Field label="New password (8+ characters):">
          <Input type="password" autoComplete="new-password" {...form.bind('newPassword')} />
        </Field>
        <Field label="Repeat new password:">
          <Input type="password" autoComplete="new-password" {...form.bind('repeat')} />
        </Field>
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Change password'}
      </Button>
    </Card>
  )
}

/** The one password the admin shares with the members of the mess. */
function MemberPasswordForm() {
  const { mess, setMess } = useAuth()
  const { notify, confirm } = useFeedback()
  const form = useForm({ password: '' })
  const { submit, busy, error } = useSubmit(async () => {
    setMess(await api.put('/mess/member-password', form.values))
    form.reset()
    notify('Member password saved. Members were logged out.')
  })

  const turnOff = async () => {
    if (!(await confirm('Stop members from logging in?', 'Yes, turn off'))) return
    try {
      setMess(await api.delete('/mess/member-password'))
      notify('Member login turned off.')
    } catch (failure) {
      notify(failure.message, 'error')
    }
  }

  return (
    <Card as="form" onSubmit={submit} noValidate padding="p-5 sm:p-6">
      <SectionTitle>MEMBER PASSWORD</SectionTitle>
      <p className="mb-3.5 max-w-[70ch] text-[13px] text-slate-500">
        Share this one password with the members of your mess. They log in on the normal login page
        with their own email (the one saved in Members) and this password, and can only see the
        Monthly Overview and their account. Changing it logs every member out.{' '}
        <strong>{mess.memberPasswordSet ? 'A password is set.' : 'No password is set yet.'}</strong>
      </p>
      <FormError>{error}</FormError>
      <div className="grid gap-x-4 wide:grid-cols-3">
        <Field label="Member password (8+ characters):">
          {/* Shown as text so it can be read out and passed on. */}
          <Input autoComplete="off" {...form.bind('password')} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" disabled={busy}>
          {busy
            ? 'Saving…'
            : mess.memberPasswordSet
              ? 'Change member password'
              : 'Set member password'}
        </Button>
        {mess.memberPasswordSet && (
          <Button variant="danger" onClick={turnOff}>
            Turn off member login
          </Button>
        )}
      </div>
    </Card>
  )
}

export default function Account() {
  const { user, mess } = useAuth()
  const isMember = user.role === 'member'

  return (
    <>
      <PageHeader icon={CircleUser} title="MY ACCOUNT" />
      <DetailsCard
        picture={<Avatar name={user.name} className="size-14 text-lg" />}
        title={user.name}
        subtitle={user.email}
        tag={<Tag tone="green">{ROLE_NAMES[user.role]}</Tag>}
        details={
          isMember
            ? [
                ['Mess', mess.name],
                ['Phone', user.phone || '—'],
                ['Member since', formatDate(toIso(new Date(user.createdAt)))],
              ]
            : [
                ['Account created', formatDateTime(user.createdAt)],
                ['Last login', formatDateTime(user.lastLoginAt)],
              ]
        }
      />
      {isMember && <MemberOverview />}
      {/* Members share the mess's password, so they have none of their own. */}
      {!isMember && <PasswordForm />}
      {user.role === 'admin' && <MemberPasswordForm />}
    </>
  )
}
