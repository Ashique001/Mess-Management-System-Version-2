// Class names shared by the front page, login and registration.

/** The width and side spacing of every row, so that edges line up across pages. */
export const PAGE = 'mx-auto w-full max-w-[120rem] px-5 sm:px-8 lg:px-12 xl:px-20'

const BUTTON =
  'inline-flex items-center justify-center rounded-lg font-semibold whitespace-nowrap transition focus-visible:outline-glow'

export const PRIMARY = `${BUTTON} bg-linear-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-violet-900/60 hover:brightness-110`

export const SECONDARY = `${BUTTON} border border-white/25 bg-white/5 text-white backdrop-blur hover:bg-white/15`
