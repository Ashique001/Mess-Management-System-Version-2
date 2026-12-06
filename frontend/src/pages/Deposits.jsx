import { Wallet } from 'lucide-react'
import CrudPage from '../components/CrudPage.jsx'
import MonthPicker from '../components/MonthPicker.jsx'
import { ErrorState } from '../components/State.jsx'
import { Field, Input, Select } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { useMonthList } from '../hooks/useMonthList.js'
import { byMember } from '../lib/deposits.js'
import { formatDate, formatMoney, sumMoney, todayIso } from '../lib/format.js'
import { monthLabel } from '../lib/month.js'

const emptyForm = () => ({ memberId: '', date: todayIso(), amount: '' })

const toForm = (deposit) => ({
  memberId: deposit.memberId,
  date: deposit.date,
  amount: String(deposit.amount),
})

const COLUMNS = [
  {
    key: 'memberName',
    label: 'Member',
    align: 'center',
    wrap: true,
    // One cell for all of the member's deposits.
    span: (d) => d.memberCount ?? 0,
  },
  { key: 'date', label: 'Date', marksSelection: true, render: (d) => formatDate(d.date) },
  { key: 'amount', label: 'Amount', align: 'right', render: (d) => formatMoney(d.amount) },
  {
    key: 'memberTotal',
    label: <span className="text-blue-700">Member Total</span>,
    align: 'center',
    span: (d) => d.memberCount ?? 0,
    // Shown once for each member, beside all of their deposits.
    render: (d) =>
      d.memberTotal != null && (
        <>
          <strong className="text-blue-700">{formatMoney(d.memberTotal)}</strong>
          <div className="text-xs text-slate-500">
            {d.memberCount} {d.memberCount === 1 ? 'deposit' : 'deposits'}
          </div>
        </>
      ),
  },
]

export default function Deposits() {
  const list = useMonthList('/deposits')
  const members = useApi('/members')

  return (
    <>
      {members.error && <ErrorState error={members.error} onRetry={members.reload} />}
      <CrudPage
        icon={Wallet}
        title="MEMBER DEPOSIT MANAGEMENT"
        formTitle="NEW DEPOSIT ENTRY"
        listTitle="DEPOSIT TRANSACTION HISTORY"
        noun="deposit"
        addLabel="Save Deposit"
        addTone="green"
        emptyForm={emptyForm}
        toForm={toForm}
        columns={COLUMNS}
        query={list.query}
        toolbar={<MonthPicker className="mb-2.5" value={list.month} onChange={list.setMonth} />}
        scope={list.month}
        arrange={byMember}
        groupKey={(d) => d.memberId}
        footer={(items) => [
          { key: 'label', colSpan: 3, content: `All Members · ${monthLabel(list.month)}` },
          {
            key: 'total',
            align: 'right',
            content: formatMoney(sumMoney(items.map((d) => d.amount))),
          },
        ]}
        onAdd={list.add}
        onUpdate={list.update}
        onDelete={list.remove}
        renderFields={({ form, setField }) => {
          // Active members, plus the owner of the selected deposit if inactive.
          const options = (members.data?.items ?? []).filter(
            (m) => m.active || m.id === form.memberId,
          )
          return (
            <>
              <Field label="Select Member:">
                <Select value={form.memberId} onChange={setField('memberId')}>
                  <option value="">{members.loading ? 'Loading…' : '— Select —'}</option>
                  {options.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                      {m.active ? '' : ' (Inactive)'}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Deposit Date:">
                <Input type="date" value={form.date} onChange={setField('date')} />
              </Field>
              <Field label="Deposit Amount (৳):">
                <Input
                  inputMode="decimal"
                  value={form.amount}
                  onChange={setField('amount')}
                  autoComplete="off"
                />
              </Field>
            </>
          )
        }}
      />
    </>
  )
}
