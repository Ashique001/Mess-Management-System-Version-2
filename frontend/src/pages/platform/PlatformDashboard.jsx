// The super admin's start page: totals, growth over time and the newest messes.

import { Building2, CircleCheck, CirclePause, Hourglass, LayoutDashboard, UserCog, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import GrowthChart from '../../components/GrowthChart.jsx'
import MessStatusTag from '../../components/MessStatusTag.jsx'
import { Loaded } from '../../components/State.jsx'
import { Button, Card, PageHeader, Select, StatCard } from '../../components/ui.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../lib/api.js'
import { formatDate, toIso } from '../../lib/format.js'

// Status colours always come with the name of the status.
const STATUSES = [
  { key: 'active', label: 'Active', swatch: 'bg-emerald-600', fill: 'fill-emerald-600' },
  { key: 'pending', label: 'Pending', swatch: 'bg-amber-500', fill: 'fill-amber-500' },
  { key: 'suspended', label: 'Suspended', swatch: 'bg-red-600', fill: 'fill-red-600' },
]

function Totals({ stats, growth }) {
  const { messes, activeMembers, users } = stats
  const thisMonth = (series) => `+${series.at(-1).added} this month`
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 wide:grid-cols-6">
      <StatCard
        icon={Building2}
        label="TOTAL MESSES"
        value={messes.total}
        note={growth && thisMonth(growth.messes)}
      />
      <StatCard
        icon={Users}
        label="ACTIVE MEMBERS"
        value={activeMembers}
        tone="blue"
        note={growth && thisMonth(growth.activeMembers)}
      />
      <StatCard icon={CircleCheck} label="ACTIVE MESSES" value={messes.active} tone="green" />
      <StatCard icon={Hourglass} label="PENDING" value={messes.pending} tone="amber" />
      <StatCard icon={CirclePause} label="SUSPENDED" value={messes.suspended} tone="red" />
      <StatCard icon={UserCog} label="ADMINS & MANAGERS" value={users} />
    </div>
  )
}

/** All messes as one bar, split by status. */
function StatusOverview({ stats }) {
  const { messes, activeMembers } = stats
  const share = (count) => (messes.total ? (count / messes.total) * 100 : 0)
  const average = messes.total ? (activeMembers / messes.total).toFixed(1) : '0'

  return (
    <Card>
      <h2 className="mb-3 text-[15px] font-bold">Mess status</h2>
      <svg width="100%" height="28" className="block overflow-hidden rounded" aria-hidden="true">
        <rect width="100%" height="28" className="fill-slate-100" />
        {STATUSES.map((status, i) => {
          const before = STATUSES.slice(0, i).reduce((sum, s) => sum + share(messes[s.key]), 0)
          return (
            messes[status.key] > 0 && (
              <rect
                key={status.key}
                x={`${before}%`}
                width={`${share(messes[status.key])}%`}
                height="28"
                strokeWidth="2"
                className={`stroke-white ${status.fill}`}
              />
            )
          )
        })}
      </svg>
      <ul className="mt-3 divide-y divide-slate-100 text-sm">
        {STATUSES.map((status) => (
          <li key={status.key}>
            <Link
              to={`/platform?status=${status.key}`}
              className="flex items-center gap-2.5 py-2 hover:bg-slate-50"
            >
              <span className={`size-3 rounded-sm ${status.swatch}`} aria-hidden="true" />
              {status.label}
              <strong className="ml-auto tabular-nums">{messes[status.key]}</strong>
              <span className="w-12 text-right text-slate-500 tabular-nums">
                {Math.round(share(messes[status.key]))}%
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-slate-200 pt-3 text-sm text-slate-500">
        Average active members per mess: <strong className="text-slate-900">{average}</strong>
      </p>
    </Card>
  )
}

function NewestMesses({ query, onApprove, busy }) {
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold">Newest messes</h2>
        <Link to="/platform" className="text-sm font-semibold text-blue-700 hover:underline">
          View all
        </Link>
      </div>
      <Loaded query={query}>
        {({ items }) => (
          <ul className="divide-y divide-slate-100">
            {items.map((mess) => (
              <li key={mess.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5">
                <div className="min-w-0 flex-1 basis-40">
                  <Link
                    to={`/platform/messes/${mess.id}`}
                    className="font-semibold wrap-anywhere text-blue-700 hover:underline"
                  >
                    {mess.name}
                  </Link>
                  <div className="text-xs wrap-anywhere text-slate-500">
                    {mess.admin ? `${mess.admin.name}, ` : ''}joined{' '}
                    {formatDate(toIso(new Date(mess.createdAt)))}
                  </div>
                  {mess.transactionId && (
                    <div className="text-xs break-all text-slate-700">
                      TrxID: <strong>{mess.transactionId}</strong>
                    </div>
                  )}
                </div>
                <MessStatusTag status={mess.status} />
                {mess.status === 'pending' && (
                  <Button size="sm" variant="green" disabled={busy} onClick={() => onApprove(mess)}>
                    Approve
                  </Button>
                )}
              </li>
            ))}
            {items.length === 0 && (
              <li className="py-7 text-center text-sm text-slate-500">No messes yet.</li>
            )}
          </ul>
        )}
      </Loaded>
    </Card>
  )
}

export default function PlatformDashboard() {
  const [months, setMonths] = useState(6)
  const stats = useApi('/platform/stats')
  // A year is loaded once, so changing the range needs no new request.
  const growth = useApi('/platform/growth?months=12')
  const newest = useApi('/platform/messes?limit=6')
  const { run, busy } = useAction()

  const approve = async (mess) => {
    const done = await run(
      () => api.patch(`/platform/messes/${mess.id}`, { status: 'active' }),
      `${mess.name} approved.`,
    )
    if (done) {
      stats.reload()
      newest.reload()
    }
  }

  return (
    <>
      <PageHeader icon={LayoutDashboard} title="DASHBOARD" subtitle="How your service is growing" />

      <Loaded query={stats}>
        {(totals) => <Totals stats={totals} growth={growth.data} />}
      </Loaded>

      <div className="flex items-center gap-2.5">
        <label htmlFor="range" className="text-sm font-semibold text-slate-600">
          Growth over
        </label>
        <Select
          id="range"
          className=""
          value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
        >
          <option value={6}>Last 6 months</option>
          <option value={12}>Last 12 months</option>
        </Select>
      </div>

      <Loaded query={growth}>
        {({ messes, activeMembers }) => (
          <div className="grid gap-4.5 wide:grid-cols-2">
            <GrowthChart
              title="Mess growth"
              note="Total messes at the end of each month. Deleted messes are not counted."
              series={messes.slice(-months)}
            />
            <GrowthChart
              title="Active member growth"
              note="Members who are active now, counted from the month they were added."
              series={activeMembers.slice(-months)}
            />
          </div>
        )}
      </Loaded>

      {stats.data && (
        <div className="grid items-start gap-4.5 wide:grid-cols-[2fr_3fr]">
          <StatusOverview stats={stats.data} />
          <NewestMesses query={newest} onApprove={approve} busy={busy} />
        </div>
      )}
    </>
  )
}
