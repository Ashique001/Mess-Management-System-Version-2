// The logged-in person's account: who they are and their password.

import { CircleUser } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'
import { ROLE_NAMES } from '../auth/roles.js'
import Avatar from '../components/Avatar.jsx'
import { FormError } from '../components/AuthShell.jsx'
import DetailsCard from '../components/DetailsCard.jsx'
import { useFeedback } from '../components/Feedback.jsx'
import { Button, Card, Field, Input, PageHeader, SectionTitle, Tag } from '../components/ui.jsx'
import { useForm } from '../hooks/useForm.js'
import { useSubmit } from '../hooks/useSubmit.js'
import { formatDateTime } from '../lib/format.js'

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

export default function Account() {
  const { user } = useAuth()

  return (
    <>
      <PageHeader icon={CircleUser} title="MY ACCOUNT" />
      <DetailsCard
        picture={<Avatar name={user.name} className="size-14 text-lg" />}
        title={user.name}
        subtitle={user.email}
        tag={<Tag tone="green">{ROLE_NAMES[user.role]}</Tag>}
        details={[
          ['Account created', formatDateTime(user.createdAt)],
          ['Last login', formatDateTime(user.lastLoginAt)],
        ]}
      />
      <PasswordForm />
    </>
  )
}
