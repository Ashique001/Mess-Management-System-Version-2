import { Users } from 'lucide-react'
import CrudPage from '../components/CrudPage.jsx'
import { Field, InactiveTag, Input, Select, Tag } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../lib/api.js'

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

const COLUMNS = [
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

  return (
    <CrudPage
      icon={Users}
      title="MEMBER MANAGEMENT"
      formTitle="MEMBER DETAILS"
      listTitle="REGISTERED MEMBERS LIST"
      noun="member"
      addLabel="Add Member"
      emptyForm={emptyForm}
      toForm={toForm}
      columns={COLUMNS}
      query={query}
      onAdd={(form) => api.post('/members', toInput(form))}
      onUpdate={(id, form) => api.put(`/members/${id}`, toInput(form))}
      onDelete={(id) => api.delete(`/members/${id}`)}
      renderFields={({ form, setField }) => (
        <>
          <Field label="Full Name:">
            <Input
              value={form.name}
              onChange={setField('name')}
              maxLength={100}
              autoComplete="off"
            />
          </Field>
          <Field label="Email:">
            <Input
              type="email"
              required
              value={form.email}
              onChange={setField('email')}
              maxLength={254}
              autoComplete="off"
            />
          </Field>
          <Field label="Phone Number:">
            <Input
              type="tel"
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
  )
}
