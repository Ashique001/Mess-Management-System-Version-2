// The public front page. It fills the height of the screen.

import { Link } from 'react-router'
import Backdrop from '../components/public/Backdrop.jsx'
import Credits from '../components/public/Credits.jsx'
import ExampleSheet from '../components/public/ExampleSheet.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import { PAGE, PRIMARY, SECONDARY } from '../components/public/styles.js'

const FEATURES = [
  {
    title: 'Daily meals',
    text: 'Tick lunch and dinner for every member. Totals add up on their own.',
  },
  {
    title: 'Bazar and deposits',
    text: 'Record market spending and the money each member pays in.',
  },
  {
    title: 'Fair settlement',
    text: 'The meal rate and every balance are calculated for any period.',
  },
  {
    title: 'Admin and managers',
    text: 'The mess owner stays in charge and lets managers run the daily work.',
  },
]

export default function Landing() {
  return (
    <div className="public-page relative isolate flex min-h-dvh flex-col text-white">
      <Backdrop />
      <PublicHeader />

      <main
        className={`${PAGE} grid flex-1 content-center items-center gap-10 py-8 lg:grid-cols-[1fr_32rem] lg:gap-14 [@media(max-height:780px)]:py-3`}
      >
        <div className="max-lg:text-center">
          <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl xl:text-6xl">
            Run your mess without the notebook
          </h1>
          <p className="mt-5 max-w-md text-lg text-indigo-100/85 max-lg:mx-auto">
            Track meals, market expenses and member deposits, and get the final settlement
            automatically.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 max-lg:justify-center">
            <Link to="/register" className={`${PRIMARY} h-12 px-6`}>
              Register your mess
            </Link>
            <Link to="/login" className={`${SECONDARY} h-12 px-6`}>
              I already have an account
            </Link>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <ExampleSheet />
        </div>
      </main>

      <footer className="border-t border-white/15 bg-night/25">
        <ul
          className={`${PAGE} grid gap-x-8 gap-y-5 py-6 sm:grid-cols-2 lg:grid-cols-4 [@media(max-height:780px)]:py-4`}
        >
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <h2 className="font-display font-bold">{feature.title}</h2>
              <p className="mt-1 text-sm text-indigo-100/75">{feature.text}</p>
            </li>
          ))}
        </ul>
        <Credits className="border-t border-white/10 px-5 py-3 [@media(max-height:780px)]:py-2" />
      </footer>
    </div>
  )
}
