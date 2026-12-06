// A member's own month: what they deposited and how many meals they had. Shown
// in My Account. It has no market cost or meal rate: those are not for members.

import { useState } from 'react'
import DataTable from './DataTable.jsx'
import MonthPicker from './MonthPicker.jsx'
import { Loaded } from './State.jsx'
import { Card, SectionTitle, StatCard } from './ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { formatDate, formatMoney } from '../lib/format.js'
import { currentMonth, monthLabel } from '../lib/month.js'

const DEPOSIT_COLUMNS = [
  { key: 'date', label: 'Date', render: (d) => formatDate(d.date) },
  { key: 'amount', label: 'Amount', align: 'right', render: (d) => formatMoney(d.amount) },
]

const BREAKDOWN = [
  ['Lunch', 'lunch'],
  ['Dinner', 'dinner'],
  ['Own meals', 'ownMeals'],
  ['Guest meals', 'guestMeals'],
]

export default function MemberOverview() {
  const [month, setMonth] = useState(currentMonth)
  const query = useApi(`/reports/mine?month=${month}`)

  return (
    <>
      <MonthPicker value={month} onChange={setMonth} />
      <Loaded query={query}>
        {(mine) => (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 wide:grid-cols-4">
              <StatCard label="MY DEPOSIT" value={formatMoney(mine.deposit)} tone="green" />
              <StatCard label="TOTAL MEAL" value={mine.totalMeals} tone="amber" highlight />
              <StatCard label="GUEST MEAL" value={mine.guestMeals} />
              <StatCard label="MEAL SHARE" value={`${mine.mealShare.toFixed(1)} %`} tone="blue" />
            </div>

            <div className="grid items-start gap-4.5 wide:grid-cols-2">
              <Card>
                <SectionTitle>MY OVERVIEW · {monthLabel(month).toUpperCase()}</SectionTitle>
                <dl className="divide-y divide-slate-200">
                  {BREAKDOWN.map(([label, key]) => (
                    <div key={key} className="flex justify-between py-2.5">
                      <dt className="text-slate-600">{label}</dt>
                      <dd className="font-semibold">{mine[key]}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between py-2.5">
                    <dt className="font-bold">Total meals</dt>
                    <dd className="font-bold text-amber-700">{mine.totalMeals}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-xs text-slate-500">
                  Guest meals are counted in lunch, dinner and the total.
                </p>
              </Card>

              <Card>
                <SectionTitle>MY DEPOSITS</SectionTitle>
                <DataTable
                  columns={DEPOSIT_COLUMNS}
                  rows={mine.deposits}
                  emptyText="No deposits this month."
                  footer={[
                    { key: 'label', content: 'Total' },
                    { key: 'total', align: 'right', content: formatMoney(mine.deposit) },
                  ]}
                />
              </Card>
            </div>
          </>
        )}
      </Loaded>
    </>
  )
}
