// A small working example of the meal sheet for the front page. Ticking a meal
// changes the meal rate and every balance, with the same formulas as the app.
// The people and amounts are made up and nothing is saved.

import { useState } from 'react'
import { formatMoney } from '../../lib/format.js'

const MARKET_COST = 8400

// `earlier` is the number of meals eaten before today.
const MEMBERS = [
  { name: 'Rahim', earlier: 38, deposit: 2500, lunch: true, dinner: true },
  { name: 'Karim', earlier: 41, deposit: 2500, lunch: true, dinner: false },
  { name: 'Sumon', earlier: 34, deposit: 1900, lunch: false, dinner: true },
  { name: 'Nayeem', earlier: 31, deposit: 2000, lunch: true, dinner: true },
]

const MEALS = ['lunch', 'dinner']
const COLUMNS = 'grid grid-cols-[1fr_3rem_3rem_6.5rem] items-center gap-x-1 sm:gap-x-3'

const mealsOf = (member) => member.earlier + Number(member.lunch) + Number(member.dinner)

export default function ExampleSheet() {
  const [members, setMembers] = useState(MEMBERS)
  const totalMeals = members.reduce((sum, member) => sum + mealsOf(member), 0)
  const rate = MARKET_COST / totalMeals

  const toggle = (name, meal) =>
    setMembers((current) =>
      current.map((m) => (m.name === name ? { ...m, [meal]: !m[meal] } : m)),
    )

  return (
    <figure className="w-full max-w-lg">
      <div className="tilt overflow-hidden rounded-2xl bg-white text-ink shadow-[0_40px_80px_-20px_rgb(0_0_0/0.6),0_0_60px_-10px_rgb(124_58_237/0.55)]">
        <div className="flex items-baseline justify-between gap-3 px-5 pt-4 pb-3 sm:px-6">
          <h2 className="font-display text-lg font-bold">Today’s meals</h2>
          <span className="text-sm text-slate-500">Example mess</span>
        </div>

        <div className={`${COLUMNS} px-5 pb-1.5 text-[13px] text-slate-500 sm:px-6`}>
          <span>Member</span>
          <span className="text-center">Lunch</span>
          <span className="text-center">Dinner</span>
          <span className="text-right">Balance</span>
        </div>

        <ul className="border-t border-slate-100">
          {members.map((member) => {
            const balance = member.deposit - mealsOf(member) * rate
            return (
              <li
                key={member.name}
                className={`${COLUMNS} border-b border-slate-100 px-5 py-2 sm:px-6 [@media(max-height:700px)]:py-1`}
              >
                <span className="truncate font-semibold">{member.name}</span>
                {MEALS.map((meal) => (
                  <label key={meal} className="flex cursor-pointer justify-center py-1">
                    <input
                      type="checkbox"
                      className="size-5 accent-brand"
                      aria-label={`${member.name}, ${meal}`}
                      checked={member[meal]}
                      onChange={() => toggle(member.name, meal)}
                    />
                  </label>
                ))}
                <span
                  className={`text-right text-sm font-semibold tabular-nums ${balance < 0 ? 'text-red-600' : 'text-emerald-600'}`}
                >
                  {formatMoney(balance)}
                </span>
              </li>
            )
          })}
        </ul>

        <dl className="grid grid-cols-3 gap-2 bg-mist px-5 py-3.5 sm:px-6">
          <Total label="Market cost" value={formatMoney(MARKET_COST)} />
          <Total label="Meals" value={totalMeals} />
          <Total label="Meal rate" value={formatMoney(rate)} strong />
        </dl>
      </div>
      <figcaption className="mt-3 text-center text-sm text-indigo-100/80">
        Tick or untick a meal and watch the balances change.
      </figcaption>
    </figure>
  )
}

function Total({ label, value, strong = false }) {
  return (
    <div className={strong ? 'text-right' : ''}>
      <dt className="text-[13px] text-slate-500">{label}</dt>
      <dd
        className={`font-display text-lg font-bold tabular-nums sm:text-xl ${strong ? 'text-brand' : ''}`}
      >
        {value}
      </dd>
    </div>
  )
}
