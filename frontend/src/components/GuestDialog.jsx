// The pop-up for the guests a member brought on one day.

import { Minus, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatDate } from '../lib/format.js'
import { Button, Input } from './ui.jsx'

// The server accepts no more than this.
const MAX_GUESTS = 50

const STEP =
  'flex size-10 items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-40'

function Stepper({ label, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="rounded-lg border border-slate-200 p-3">
      <div className="mb-2 text-center text-sm font-semibold text-slate-600">{label}</div>
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        <button
          type="button"
          className={`${STEP} border-slate-300`}
          aria-label={`Fewer: ${label}`}
          disabled={value <= 0}
          onClick={() => onChange(value - 1)}
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <output className="min-w-6 text-center text-lg font-bold text-amber-700">{value}</output>
        <button
          type="button"
          className={`${STEP} border-amber-400 bg-amber-50 text-amber-800`}
          aria-label={`More: ${label}`}
          disabled={value >= MAX_GUESTS}
          onClick={() => onChange(value + 1)}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** `onSave` receives { guestLunch, guestDinner, guestNote }. */
export default function GuestDialog({ member, date, onSave, onClose }) {
  const ref = useRef(null)
  const [lunch, setLunch] = useState(member.guestLunch)
  const [dinner, setDinner] = useState(member.guestDinner)
  const [note, setNote] = useState(member.guestNote)
  const total = lunch + dinner

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  const submit = (event) => {
    event.preventDefault()
    onSave({ guestLunch: lunch, guestDinner: dinner, guestNote: total ? note.trim() : '' })
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="guest-title"
      className="m-auto w-[min(520px,calc(100vw-24px))] rounded-xl p-4 text-slate-900 backdrop:bg-slate-900/50 sm:p-5.5"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <form onSubmit={submit}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="guest-title" className="text-xl font-bold">
              Guest Meals
            </h2>
            <p className="text-sm wrap-anywhere text-slate-500">
              Member: <strong className="text-slate-900">{member.name}</strong> · Date:{' '}
              {formatDate(date)}
            </p>
          </div>
          <Button variant="grey" aria-label="Close" onClick={onClose}>
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          <Stepper label="Guest Lunch" value={lunch} onChange={setLunch} />
          <Stepper label="Guest Dinner" value={dinner} onChange={setDinner} />
        </div>
        <label className="mt-4 flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-slate-600">Note (optional)</span>
          <Input
            className="w-full border-amber-300 bg-amber-50"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            autoComplete="off"
          />
        </label>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-slate-500">
            Total guest meals: <strong className="text-amber-700">{total}</strong>
          </span>
          <div className="ml-auto flex gap-2.5">
            <Button variant="plain" className="border-slate-300!" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="green">
              Save Guest Meals
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
