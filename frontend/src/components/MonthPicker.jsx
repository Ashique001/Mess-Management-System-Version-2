// "Current month", previous, a list of months, next.

import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  currentMonth,
  FIRST_MONTH,
  LAST_MONTH,
  monthLabel,
  monthOptions,
  shiftMonth,
} from '../lib/month.js'
import { Button, Select } from './ui.jsx'

/**
 * `value` is 'YYYY-MM', or null for a period that is not one month; the arrows
 * then start from `near`.
 */
export default function MonthPicker({ value, near = value, onChange, className = '' }) {
  const from = near || currentMonth()
  const step = (by) => onChange(shiftMonth(from, by))

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <Button
        variant="soft"
        className="border-blue-600!"
        aria-pressed={value === currentMonth()}
        onClick={() => onChange(currentMonth())}
      >
        Current month
      </Button>
      <div className="flex items-center gap-2 max-sm:w-full">
        <Button
          variant="plain"
          className="border-slate-300!"
          aria-label="Previous month"
          disabled={from <= FIRST_MONTH}
          onClick={() => step(-1)}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <Select
          className="w-44 font-semibold max-sm:min-w-0 max-sm:flex-1"
          aria-label="Month"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        >
          {value === null && (
            <option value="" disabled>
              Custom period
            </option>
          )}
          {monthOptions(value).map((month) => (
            <option key={month} value={month}>
              {monthLabel(month)}
            </option>
          ))}
        </Select>
        <Button
          variant="plain"
          className="border-slate-300!"
          aria-label="Next month"
          disabled={from >= LAST_MONTH}
          onClick={() => step(1)}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
