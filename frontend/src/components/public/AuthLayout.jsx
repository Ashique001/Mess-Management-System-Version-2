// The full-height frame of the login and registration pages: a short
// explanation on the left (wide screens only) and the form on a glass card on
// the right, between the same top bar and footer line as the front page.

import Backdrop from './Backdrop.jsx'
import Credits from './Credits.jsx'
import PublicHeader from './PublicHeader.jsx'
import { PAGE } from './styles.js'

export default function AuthLayout({
  title,
  subtitle,
  aside,
  // The narrow login card sits a little in from the right, nearer the text.
  width = 'max-w-sm lg:mr-20',
  children,
}) {
  return (
    <div className="public-page relative isolate flex min-h-dvh flex-col text-white">
      <Backdrop />
      <PublicHeader />

      <main
        className={`${PAGE} grid flex-1 content-center items-center gap-14 py-4 lg:grid-cols-[5fr_7fr] [@media(max-height:780px)]:py-1`}
      >
        <div className="hidden lg:block">{aside}</div>

        {/* The dark colour scheme keeps the browser's autofill readable. */}
        <div
          className={`glass w-full justify-self-center rounded-3xl p-5 [color-scheme:dark] sm:px-9 sm:py-7 lg:justify-self-end [@media(max-height:780px)]:py-4 ${width}`}
        >
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-indigo-100/75">{subtitle}</p>}
          <div className="mt-5 [@media(max-height:780px)]:mt-3">{children}</div>
        </div>
      </main>

      <Credits className="border-t border-white/10 px-5 py-3 [@media(max-height:780px)]:py-2" />
    </div>
  )
}

export function AuthField({ label, className = '', ...props }) {
  return (
    <label className={`mb-4 flex flex-col gap-1.5 [@media(max-height:780px)]:mb-2 [@media(max-height:780px)]:gap-1 ${className}`}>
      <span className="text-sm font-semibold text-indigo-50">{label}</span>
      {/* 16px text on phones stops iPhones from zooming in on a tap. */}
      <input
        className="h-11 w-full rounded-xl border border-white/25 bg-night/50 px-3.5 text-base text-white transition hover:border-white/40 focus:border-glow focus:bg-night/70 focus:ring-3 focus:ring-glow/25 focus:outline-none sm:text-sm [@media(max-height:780px)]:h-9"
        {...props}
      />
    </label>
  )
}

export function AuthButton(props) {
  return (
    <button
      type="submit"
      className="mt-1 h-12 w-full rounded-xl bg-linear-to-r from-blue-600 to-violet-600 font-semibold text-white shadow-lg ring-1 shadow-violet-600/40 ring-white/20 transition ring-inset hover:shadow-violet-500/60 hover:brightness-110 focus-visible:outline-glow disabled:cursor-not-allowed disabled:opacity-60 [@media(max-height:780px)]:h-11"
      {...props}
    />
  )
}

export const AUTH_LINK =
  'font-semibold text-glow underline-offset-4 hover:underline focus-visible:outline-glow'
