// The full-height frame of the login and registration pages: a short
// explanation on the left (wide screens only) and the form on the right.

import Backdrop from './Backdrop.jsx'
import Brand from './Brand.jsx'
import Credits from './Credits.jsx'

export default function AuthLayout({ title, subtitle, aside, width = 'max-w-sm', children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-ink lg:grid lg:grid-cols-[5fr_7fr]">
      <aside className="relative isolate flex flex-col px-5 py-4 text-white lg:px-12 lg:py-9 xl:px-16">
        <Backdrop />
        <Brand className="self-start" />
        <div className="my-auto hidden py-8 lg:block">{aside}</div>
      </aside>

      <main className="flex flex-1 flex-col items-center bg-mist bg-[radial-gradient(60%_50%_at_100%_0%,rgb(167_139_250/0.3),transparent),radial-gradient(60%_50%_at_0%_100%,rgb(96_165_250/0.28),transparent)] px-4 py-6 sm:px-8 [@media(max-height:700px)]:py-3">
        {/* "my-auto" centres the form and still lets a tall one scroll. */}
        <div
          className={`my-auto w-full rounded-2xl border border-white bg-white/90 p-5 shadow-[0_30px_60px_-25px_rgb(49_46_129/0.4)] sm:px-8 sm:py-6 [@media(max-height:700px)]:py-4 ${width}`}
        >
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-slate-500">{subtitle}</p>}
          <div className="mt-5 [@media(max-height:700px)]:mt-3">{children}</div>
        </div>
        <Credits className="mt-4 [@media(max-height:700px)]:mt-2" />
      </main>
    </div>
  )
}

export function AuthField({ label, className = '', ...props }) {
  return (
    <label className={`mb-4 flex flex-col gap-1.5 [@media(max-height:700px)]:mb-3 ${className}`}>
      <span className="text-sm font-semibold">{label}</span>
      {/* 16px text on phones stops iPhones from zooming in on a tap. */}
      <input
        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base transition-colors hover:border-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/20 focus:outline-none sm:text-sm [@media(max-height:700px)]:h-10"
        {...props}
      />
    </label>
  )
}

export function AuthButton(props) {
  return (
    <button
      type="submit"
      className="mt-1 h-12 w-full rounded-lg bg-linear-to-r from-blue-600 to-violet-600 font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60 [@media(max-height:700px)]:h-11"
      {...props}
    />
  )
}

export const AUTH_LINK =
  'font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-brand'
