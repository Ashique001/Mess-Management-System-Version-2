// The full-height frame of the login and registration pages: a short
// explanation on the left (wide screens only) and the form on the right.

import Brand from './Brand.jsx'

export default function AuthLayout({ title, subtitle, aside, width = 'max-w-sm', children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-ink lg:grid lg:grid-cols-[5fr_7fr]">
      <aside className="flex flex-col bg-pine px-5 py-4 text-white lg:px-12 lg:py-9 xl:px-16">
        <Brand className="self-start" />
        <div className="my-auto hidden py-8 lg:block">{aside}</div>
      </aside>

      <main className="flex flex-1 flex-col items-center px-5 py-8 sm:px-8 [@media(max-height:700px)]:py-5">
        {/* "my-auto" centres the form and still lets a tall one scroll. */}
        <div className={`my-auto w-full ${width}`}>
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-slate-500">{subtitle}</p>}
          <div className="mt-7 [@media(max-height:700px)]:mt-4">{children}</div>
        </div>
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
        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base transition-colors hover:border-slate-400 focus:border-leaf focus:ring-3 focus:ring-leaf/20 focus:outline-none sm:text-sm [@media(max-height:700px)]:h-10"
        {...props}
      />
    </label>
  )
}

export function AuthButton(props) {
  return (
    <button
      type="submit"
      className="mt-1 h-12 w-full rounded-lg bg-pine font-semibold text-white transition-colors hover:bg-leaf focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-60 [@media(max-height:700px)]:h-11"
      {...props}
    />
  )
}

export const AUTH_LINK =
  'font-semibold text-leaf underline-offset-4 hover:underline focus-visible:outline-leaf'
