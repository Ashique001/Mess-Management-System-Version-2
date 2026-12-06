import { Users } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import CrudPage from '../components/CrudPage.jsx'
import { useFeedback } from '../components/Feedback.jsx'
import PasswordDialog from '../components/PasswordDialog.jsx'
import { Button, Field, InactiveTag, Input, Select, Tag } from '../components/ui.jsx'
import { useAction } from '../hooks/useAction.js'
import { useApi } from '../hooks/useApi.js'
import { api } from '../lib/api.js'

// The same limit as the server's.
const MAX_MANAGERS = 2

const emptyForm = () => ({ name: '', email: '', phone: '', status: 'Active' })

const toForm = (member) => ({
  name: member.name,
  email: member.email ?? '',
  phone: member.phone,
  status: member.active ? 'Active' : 'Inactive',
})

const toInput = ({ name, email, phone, status }) => ({
  name,
  email,
  phone,
  active: status === 'Active',
})

const BASE_COLUMNS = [
  { key: 'name', label: 'Name', wrap: true },
  { key: 'email', label: 'Email', wrap: true, hideSmall: true, render: (m) => m.email || '—' },
  { key: 'phone', label: 'Phone', render: (m) => m.phone || '—' },
  {
    key: 'active',
    label: 'Status',
    render: (m) => (m.active ? <Tag tone="green">Active</Tag> : <InactiveTag />),
  },
]

export default function Members() {
  const query = useApi('/members')
  const { user } = useAuth()
  const { confirm, notify } = useFeedback()
  const { run, busy } = useAction()
  // The member being made a manager, or whose manager password is being set.
  const [dialog, setDialog] = useState(null)

  const isAdmin = user.role === 'admin'
  const managers = query.data?.items.filter((m) => m.login === 'manager').length ?? 0

  const savePassword = async (password) => {
    const { member, assign } = dialog
    await (assign
      ? api.post(`/members/${member.id}/manager`, { password })
      : api.patch(`/members/${member.id}/manager`, { password }))
    setDialog(null)
    query.reload()
    notify(
      assign
        ? `${member.name} is now a manager. Give them the email and password.`
        : 'New password saved.',
    )
  }

  const unassign = async (member) => {
    if (!(await confirm(`Remove ${member.name} as a manager?`, 'Yes, remove'))) return
    if (await run(() => api.delete(`/members/${member.id}/manager`), 'Manager removed.')) {
      query.reload()
    }
  }

  const assignable = (member) => {
    if (!member.active) return 'An inactive member cannot be made a manager.'
    if (!member.email) return 'Add an email address to this member first.'
    if (managers >= MAX_MANAGERS) return `A mess can have at most ${MAX_MANAGERS} managers.`
    return ''
  }

  const columns = [
    ...BASE_COLUMNS,
    {
      key: 'login',
      label: 'Manager',
      wrap: true,
      // Buttons here must not select the row.
      render: (m) => {
        if (m.login === 'admin') return <Tag tone="amber">Admin</Tag>
        if (m.login === 'manager') {
          return (
            <div
              className="flex flex-wrap items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <Tag tone="green">Manager</Tag>
              {isAdmin && (
                <>
                  <Button
                    size="sm"
                    variant="grey"
                    disabled={busy}
                    onClick={() => setDialog({ member: m, assign: false })}
                  >
                    Password
                  </Button>
                  <Button size="sm" variant="danger" disabled={busy} onClick={() => unassign(m)}>
                    Remove
                  </Button>
                </>
              )}
            </div>
          )
        }
        if (!isAdmin) return <span className="text-slate-400">—</span>
        const reason = assignable(m)
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <Button
              size="sm"
              variant="soft"
              disabled={busy || Boolean(reason)}
              title={reason || undefined}
              onClick={() => setDialog({ member: m, assign: true })}
            >
              Make manager
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <>
      <CrudPage
        icon={Users}
        title="MEMBER MANAGEMENT"
        formTitle="MEMBER DETAILS"
        listTitle="REGISTERED MEMBERS LIST"
        noun="member"
        addLabel="Add Member"
        emptyForm={emptyForm}
        toForm={toForm}
        columns={columns}
        // Managers can see the members but only the admin changes them.
        readOnly={!isAdmin}
        query={query}
        onAdd={(form) => api.post('/members', toInput(form))}
        onUpdate={(id, form) => api.put(`/members/${id}`, toInput(form))}
        onDelete={(id) => api.delete(`/members/${id}`)}
        renderFields={({ form, setField }) => (
          <>
            <Field label="Full Name: *">
              <Input
                required
                value={form.name}
                onChange={setField('name')}
                maxLength={100}
                autoComplete="off"
              />
            </Field>
            <Field label="Email: *">
              <Input
                type="email"
                required
                value={form.email}
                onChange={setField('email')}
                maxLength={254}
                autoComplete="off"
              />
            </Field>
            <Field label="Phone Number: *">
              <Input
                type="tel"
                required
                value={form.phone}
                onChange={setField('phone')}
                maxLength={20}
                autoComplete="off"
              />
            </Field>
            <Field label="Status:">
              <Select value={form.status} onChange={setField('status')}>
                <option>Active</option>
                <option>Inactive</option>
              </Select>
            </Field>
          </>
        )}
      />
      {dialog && (
        <PasswordDialog
          user={dialog.member}
          title={dialog.assign ? `Make ${dialog.member.name} a manager` : undefined}
          note={
            dialog.assign
              ? `They log in with ${dialog.member.email} and the password you choose. Give it to them privately.`
              : undefined
          }
          action={dialog.assign ? 'Make manager' : undefined}
          onSave={savePassword}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  )
}
