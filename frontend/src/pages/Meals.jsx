import { Save, UtensilsCrossed } from 'lucide-react'
import { useEffect, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import { useFeedback } from '../components/Feedback.jsx'
import GuestDialog from '../components/GuestDialog.jsx'
import { Loaded } from '../components/State.jsx'
import {
  Button,
  Card,
  Hint,
  InactiveTag,
  InlineField,
  Notice,
  PageHeader,
  SummaryCard,
} from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../lib/api.js'
import { isValidDate, todayIso } from '../lib/format.js'

const FIELDS = ['lunch', 'dinner', 'guestLunch', 'guestDinner', 'guestNote']

const ownMeals = (row) => row.lunch + row.dinner
const guestMeals = (row) => row.guestLunch + row.guestDinner

export default function Meals() {
  const { notify, confirm } = useFeedback()
  const [date, setDate] = useState(todayIso)
  // Meals changed on screen but not saved yet, by member id.
  const [changes, setChanges] = useState({})
  const [saving, setSaving] = useState(false)
  // The member whose guest pop-up is open.
  const [guestsOf, setGuestsOf] = useState(null)
  const query = useApi(isValidDate(date) ? `/meals/${date}` : null)

  const rows = (query.data?.members ?? []).map((member) => {
    const shown = { ...member, ...changes[member.id] }
    return {
      ...shown,
      savedNote: member.guestNote,
      changed: FIELDS.some((field) => shown[field] !== member[field]),
    }
  })

  const memberTotal = rows.reduce((sum, r) => sum + ownMeals(r), 0)
  const guestTotal = rows.reduce((sum, r) => sum + guestMeals(r), 0)
  const dirty = rows.some((r) => r.changed)

  // Warn before the tab is closed or reloaded with unsaved meals.
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const change = (id, values) =>
    setChanges((current) => ({ ...current, [id]: { ...current[id], ...values } }))

  const changeDate = async (next) => {
    if (dirty && !(await confirm('Discard the unsaved meals for this date?', 'Yes, discard'))) {
      return
    }
    setChanges({})
    setDate(next)
  }

  const save = async () => {
    setSaving(true)
    try {
      const saved = await api.put(`/meals/${date}`, {
        entries: rows.map((row) => ({
          memberId: row.id,
          ...Object.fromEntries(FIELDS.map((field) => [field, row[field]])),
        })),
      })
      query.setData(saved)
      setChanges({})
      notify('Meals saved successfully!')
    } catch (error) {
      notify(error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const checkbox = (meal, label) => (row) => (
    <label className="inline-flex h-8 w-7 cursor-pointer sm:w-10 items-center justify-center">
      <input
        type="checkbox"
        className="size-5.5 accent-blue-600"
        checked={row[meal]}
        disabled={saving}
        onChange={(e) => change(row.id, { [meal]: e.target.checked })}
        aria-label={`${label} for ${row.name}`}
      />
    </label>
  )

  const columns = [
    {
      key: 'name',
      label: 'Name',
      wrap: true,
      render: (row) => (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span>{row.name}</span>
          {!row.active && <InactiveTag />}
          {row.savedNote && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs wrap-anywhere text-amber-800 max-sm:rounded-md max-sm:px-1.5">
              Guest: {row.savedNote}
            </span>
          )}
        </div>
      ),
    },
    { key: 'lunch', label: 'Lunch', align: 'center', render: checkbox('lunch', 'Lunch') },
    { key: 'dinner', label: 'Dinner', align: 'center', render: checkbox('dinner', 'Dinner') },
    {
      key: 'guest',
      label: <span className="text-amber-800">Guest</span>,
      align: 'center',
      render: (row) => (
        <button
          type="button"
          className={`min-h-9 min-w-9 rounded-md border px-2 text-xs font-semibold text-amber-800 disabled:opacity-50 sm:px-3 sm:text-sm ${
            guestMeals(row)
              ? 'border-amber-400 bg-amber-100'
              : 'border-dashed border-amber-500 bg-white hover:bg-amber-50'
          }`}
          disabled={saving}
          onClick={() => setGuestsOf(row)}
          aria-label={`Guest meals for ${row.name}`}
        >
          {/* Phones show only the number, so that the total stays in view. */}
          {guestMeals(row) ? (
            <>
              {guestMeals(row)}
              <span className="max-sm:hidden">
                {guestMeals(row) === 1 ? ' guest' : ' guests'} · Edit
              </span>
            </>
          ) : (
            <>
              +<span className="max-sm:hidden"> Guest</span>
            </>
          )}
        </button>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      align: 'center',
      render: (row) => (
        <>
          <strong className="text-base">{ownMeals(row) + guestMeals(row)}</strong>
          {guestMeals(row) > 0 && (
            <div className="text-xs whitespace-normal text-slate-500">
              <span className="inline-block">{ownMeals(row)} own</span>{' '}
              <span className="inline-block">+ {guestMeals(row)} guest</span>
            </div>
          )}
        </>
      ),
    },
  ]

  return (
    <>
      <PageHeader icon={UtensilsCrossed} title="DAILY MEAL REGISTER" />
      <Card>
        <div className="mb-3.5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <InlineField
            label="Select Date:"
            type="date"
            value={date}
            disabled={saving}
            onChange={(e) => changeDate(e.target.value)}
          />
          <Hint className="">
            Check Lunch &amp; Dinner. Daily counts are tallied automatically. Use Guest to add
            guest meals for a member.
          </Hint>
        </div>

        {isValidDate(date) ? (
          <Loaded query={query}>
            {() => (
              <>
                <div className="mb-4.5 grid grid-cols-3 gap-2 sm:gap-3">
                  <SummaryCard label="TOTAL MEMBER MEAL" value={memberTotal} tone="blue" />
                  <SummaryCard label="TOTAL GUEST MEAL" value={guestTotal} tone="amber" />
                  <SummaryCard label="TOTAL MEAL" value={memberTotal + guestTotal} />
                </div>
                <DataTable
                  columns={columns}
                  rows={rows}
                  emptyText="No active members. Add one on the Members page."
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {dirty && (
                    <span className="text-sm font-semibold text-amber-700">Unsaved changes</span>
                  )}
                  <Button
                    variant="green"
                    className={`max-sm:w-full ${dirty ? 'ml-auto' : ''}`}
                    onClick={save}
                    disabled={saving || !rows.length}
                  >
                    <Save className="size-4" aria-hidden="true" />
                    {saving ? 'Saving…' : 'Save Daily Entry'}
                  </Button>
                </div>
              </>
            )}
          </Loaded>
        ) : (
          <Notice>Please choose a valid date.</Notice>
        )}
      </Card>
      {guestsOf && (
        <GuestDialog
          member={guestsOf}
          date={date}
          onClose={() => setGuestsOf(null)}
          onSave={(guests) => {
            change(guestsOf.id, guests)
            setGuestsOf(null)
          }}
        />
      )}
    </>
  )
}
