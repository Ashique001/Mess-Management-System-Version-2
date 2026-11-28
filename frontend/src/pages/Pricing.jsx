// The public pricing page.

import { Check } from 'lucide-react'
import { Link } from 'react-router'
import Backdrop from '../components/public/Backdrop.jsx'
import Credits from '../components/public/Credits.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import { PAGE, PRIMARY } from '../components/public/styles.js'
import { PAYMENT_NUMBER, PLANS } from '../lib/pricing.js'

const INCLUDED = ['Daily meal sheet', 'Bazar and deposits', 'Settlement reports']

export default function Pricing() {
  return (
    <div className="public-page pricing-page relative isolate flex min-h-dvh flex-col text-white">
      <Backdrop />
      <PublicHeader />

      <main className={`${PAGE} flex flex-1 flex-col justify-center py-6 [@media(max-height:780px)]:py-2`}>
        <h1 className="font-display text-center text-4xl font-bold tracking-tight sm:text-5xl">
          Pricing
        </h1>
        <p className="mt-3 text-center text-lg text-indigo-100/85">
          Start free, then choose by the size of your mess.
        </p>

        <ul className="mx-auto mt-8 grid w-full max-w-4xl gap-4 md:grid-cols-3 [@media(max-height:780px)]:mt-5">
          {PLANS.map((plan) => (
            <li key={plan.name} className="glass flex flex-col rounded-3xl p-6 [@media(max-height:780px)]:py-4">
              <h2 className="font-semibold text-glow">{plan.name}</h2>
              <p className="font-display mt-2 text-5xl font-bold [@media(max-height:780px)]:mt-1 [@media(max-height:780px)]:text-4xl">৳{plan.price}</p>
              <p className="mt-1 text-lg font-semibold">{plan.limit}</p>
              <p className="text-sm text-indigo-100/75">{plan.text}</p>
              <ul className="my-5 space-y-2 border-t border-white/15 pt-4 text-sm [@media(max-height:780px)]:my-3 [@media(max-height:780px)]:space-y-1 [@media(max-height:780px)]:pt-3">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-glow" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/register" className={`${PRIMARY} mt-auto h-11 px-4 text-sm`}>
                Register your mess
              </Link>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-6 max-w-2xl text-center text-indigo-100/85 [@media(max-height:780px)]:mt-4">
          For a paid plan, send the price by bKash or Nagad to{' '}
          <strong className="whitespace-nowrap text-white">{PAYMENT_NUMBER}</strong> and enter the
          transaction ID when you register.
        </p>
      </main>

      <Credits className="border-t border-white/10 px-5 py-3 [@media(max-height:780px)]:py-2" />
    </div>
  )
}
