import {
  Activity,
  Banknote,
  LayoutDashboard,
  PiggyBank,
  ShoppingCart,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import MonthPicker from '../components/MonthPicker.jsx'
import { Loaded } from '../components/State.jsx'
import { Card, PageHeader, StatCard, Tag } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { formatDate, formatMoney } from '../lib/format.js'
import { currentMonth, monthLabel } from '../lib/month.js'

const TAG_TONES = { Deposit: 'green', 'Market Expense': 'red', Meal: 'amber' }

const typeTag = (row) => <Tag tone={TAG_TONES[row.type]}>{row.type}</Tag>

const amount = (row) => (row.amount == null ? '—' : formatMoney(row.amount))

const COLUMNS = [
  { key: 'type', label: 'Activity', render: typeTag },
  { key: 'description', label: 'Description', wrap: true },
  { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
  { key: 'amount', label: 'Amount', align: 'right', render: amount },
]

/** On phones each activity takes two lines, so nothing is cut off. */
function ActivityList({ activities }) {
  return (
    <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 text-xs sm:hidden">
      {activities.map((row) => (
        <li key={row.key} className="px-2.5 py-2">
          <div className="flex justify-between gap-2">
            <span className="min-w-0 wrap-anywhere">{row.description}</span>
            <strong className="whitespace-nowrap">{amount(row)}</strong>
          </div>
          <div className="mt-1 flex items-center gap-2 text-slate-500">
            {typeTag(row)}
            {formatDate(row.date)}
          </div>
        </li>
      ))}
      {activities.length === 0 && (
        <li className="px-3 py-7 text-center text-slate-500">No records yet.</li>
      )}
    </ul>
  )
}

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth)
  const query = useApi(`/reports/dashboard?month=${month}`)

  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        title="DASHBOARD"
        subtitle={`Totals of ${monthLabel(month)}`}
      />
      <MonthPicker value={month} onChange={setMonth} />

      <Loaded query={query}>
        {(summary) => (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
              <StatCard icon={Users} label="TOTAL MEMBERS" value={summary.activeMembers} />
              <StatCard
                icon={PiggyBank}
                label="TOTAL DEPOSIT"
                value={formatMoney(summary.totalDeposit)}
                tone="green"
              />
              <StatCard
                icon={ShoppingCart}
                label="TOTAL EXPENSE"
                value={formatMoney(summary.totalExpense)}
                tone="red"
              />
              <StatCard
                icon={UtensilsCrossed}
                label="TOTAL MEALS"
                value={summary.totalMeals}
                tone="amber"
              />
              <StatCard
                icon={Banknote}
                label="CASH IN HAND"
                value={formatMoney(summary.cashInHand)}
                tone={summary.cashInHand < 0 ? 'red' : 'green'}
                note="All deposits − all expenses"
              />
              <StatCard
                highlight
                icon={Zap}
                label="MEAL RATE (EXPENSE ÷ MEALS)"
                value={formatMoney(summary.rate)}
              />
            </div>

            <Card>
              <h2 className="mb-3 flex items-center gap-2 text-[15px] font-bold">
                <Activity className="size-4.5 text-blue-600" aria-hidden="true" />
                RECENT ACTIVITIES (LIVE STREAM)
              </h2>
              <ActivityList activities={summary.recentActivities} />
              <DataTable
                className="max-sm:hidden"
                columns={COLUMNS}
                rows={summary.recentActivities}
                rowKey={(row) => row.key}
              />
            </Card>
          </>
        )}
      </Loaded>
    </>
  )
}
