// The full-height frame of the login and registration pages: a short
// explanation on the left (wide screens only) and the form on a glass card on
// the right, both over the same background.

import Backdrop from './Backdrop.jsx'
import Brand from './Brand.jsx'
import Credits from './Credits.jsx'

export default function AuthLayout({ title, subtitle, aside, width = 'max-w-sm', children }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col text-white lg:grid lg:grid-cols-[5fr_7fr]">
      <Backdrop />

      <aside className="flex flex-col px-5 py-4 lg:py-9 lg:pr-8 lg:pl-12 xl:pl-20">
        <Brand className="self-center lg:self-start" />
        <div className="my-auto hidden py-8 lg:block">{aside}</div>
      </aside>

      <main className="flex flex-1 flex-col items-center px-4 pt-2 pb-5 sm:px-8 lg:py-6 [@media(max-height:700px)]:py-3">
        {/* "my-auto" centres the form and still lets a tall one scroll. The dark
            colour scheme also keeps the browser's autofill readable. */}
        <div
          className={`glass my-auto w-full rounded-3xl p-5 [color-scheme:dark] sm:px-9 sm:py-7 [@media(max-height:700px)]:py-4 ${width}`}
        >
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-indigo-100/75">{subtitle}</p>}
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
      <span className="text-sm font-semibold text-indigo-50">{label}</span>
      {/* 16px text on phones stops iPhones from zooming in on a tap. */}
      <input
        className="h-11 w-full rounded-xl border border-white/25 bg-night/50 px-3.5 text-base text-white transition hover:border-white/40 focus:border-glow focus:bg-night/70 focus:ring-3 focus:ring-glow/25 focus:outline-none sm:text-sm [@media(max-height:700px)]:h-10"
        {...props}
      />
    </label>
  )
}

export function AuthButton(props) {
  return (
    <button
      type="submit"
      className="mt-1 h-12 w-full rounded-xl bg-linear-to-r from-blue-600 to-violet-600 font-semibold text-white shadow-lg ring-1 shadow-violet-600/40 ring-white/20 transition ring-inset hover:shadow-violet-500/60 hover:brightness-110 focus-visible:outline-glow disabled:cursor-not-allowed disabled:opacity-60 [@media(max-height:700px)]:h-11"
      {...props}
    />
  )
}

export const AUTH_LINK =
  'font-semibold text-glow underline-offset-4 hover:underline focus-visible:outline-glow'
