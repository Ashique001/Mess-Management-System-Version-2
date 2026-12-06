import { Calculator, ChartColumn } from 'lucide-react'
import { useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import { useFeedback } from '../components/Feedback.jsx'
import MonthPicker from '../components/MonthPicker.jsx'
import { ErrorState, Loading } from '../components/State.jsx'
import {
  Button,
  Card,
  DateRange,
  Hint,
  InactiveTag,
  PageHeader,
  StatCard,
  TONES,
} from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { formatAmount, formatDate, formatMoney, isValidDate, sumMoney } from '../lib/format.js'
import { currentMonth, monthLabel, monthRange, wholeMonth } from '../lib/month.js'

const COLUMNS = [
  {
    key: 'name',
    label: 'Member',
    wrap: true,
    render: (row) => (
      <>
        {row.name} {!row.active && <InactiveTag />}
      </>
    ),
  },
  { key: 'meals', label: 'Meals', align: 'center' },
  { key: 'cost', label: 'Cost', align: 'right', render: (r) => formatAmount(r.cost) },
  { key: 'deposit', label: 'Deposit', align: 'right', render: (r) => formatAmount(r.deposit) },
  {
    key: 'balance',
    label: 'Balance',
    align: 'right',
    render: (r) => (
      <strong className={Math.round(r.balance * 100) < 0 ? TONES.red : TONES.green}>
        {formatAmount(r.balance)}
      </strong>
    ),
  },
]

/** The totals row under the members. */
function totalsRow(rows, period) {
  const month = wholeMonth(period)
  const label = month
    ? monthLabel(month)
    : `${formatDate(period.from)} to ${formatDate(period.to)}`
  const total = (key) => formatAmount(sumMoney(rows.map((row) => row[key])))
  return [
    { key: 'name', content: `All Members · ${label}` },
    { key: 'meals', align: 'center', content: rows.reduce((sum, row) => sum + row.meals, 0) },
    { key: 'cost', align: 'right', content: total('cost') },
    { key: 'deposit', align: 'right', content: total('deposit') },
    { key: 'balance', align: 'right', content: total('balance') },
  ]
}

export default function Reports() {
  const { notify } = useFeedback()
  const [range, setRange] = useState(() => monthRange(currentMonth()))
  // The period that was last calculated. The current month to begin with.
  const [period, setPeriod] = useState(range)
  const query = useApi(`/reports/settlement?from=${period.from}&to=${period.to}`)
  const report = query.data

  const calculate = (event) => {
    event.preventDefault()
    if (!isValidDate(range.from) || !isValidDate(range.to)) {
      notify('Please choose valid dates.', 'warning')
    } else if (range.from > range.to) {
      notify('From date cannot be greater than To date.', 'warning')
    } else if (period.from === range.from && period.to === range.to) {
      query.reload()
    } else {
      setPeriod(range)
    }
  }

  const showMonth = (month) => {
    const next = monthRange(month)
    setRange(next)
    setPeriod(next)
  }

  return (
    <>
      <PageHeader icon={ChartColumn} title="MEAL SETTLEMENT & AUDIT REPORT" />

      <Card
        as="form"
        padding="px-4.5 py-3.5"
        className="flex flex-wrap items-center gap-x-4.5 gap-y-3"
        onSubmit={calculate}
      >
        <MonthPicker
          className="w-full"
          value={wholeMonth(range)}
          near={range.from.slice(0, 7)}
          onChange={showMonth}
        />
        <span className="text-[13px] font-bold text-slate-500 max-sm:w-full">PERIOD FILTER:</span>
        <DateRange from={range.from} to={range.to} onChange={setRange} />
        <Button type="submit" className="max-sm:flex-1" disabled={query.loading}>
          <Calculator className="size-4" aria-hidden="true" />
          {query.loading ? 'Calculating…' : 'Calculate'}
        </Button>
      </Card>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
        <StatCard label="TOTAL MARKET COST" value={formatMoney(report?.marketCost ?? 0)} />
        <StatCard label="TOTAL MEALS CONSUMED" value={report?.mealCount ?? 0} tone="amber" />
        <StatCard
          className="max-sm:col-span-2"
          label="PERIOD MEAL RATE"
          value={formatMoney(report?.rate ?? 0)}
          tone="blue"
        />
      </div>

      {query.error && <ErrorState error={query.error} onRetry={query.reload} />}

      <Card>
        {report && (
          <Hint>
            Report from {formatDate(period.from)} to {formatDate(period.to)}. A negative balance
            means the member owes money.
          </Hint>
        )}
        {query.loading && !report ? (
          <Loading />
        ) : (
          <DataTable
            columns={COLUMNS}
            rows={report?.rows ?? []}
            footer={report && totalsRow(report.rows, period)}
            emptyText={report ? 'No members in this period.' : 'No report to show.'}
          />
        )}
      </Card>
    </>
  )
}
