// Calendar months as 'YYYY-MM' strings, in the time zone of the platform's
// users, so that a mess registered just after midnight counts in the new month.

export const TIME_ZONE = 'Asia/Dhaka'

const monthFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
})

/** The month in which a moment falls. */
export const monthOf = (moment) => monthFormat.format(moment).slice(0, 7)

/** The last `count` months up to and including `last`, oldest first. */
export function monthsEndingAt(last, count) {
  const [year, month] = last.split('-').map(Number)
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(year, month - count + index, 1)).toISOString().slice(0, 7),
  )
}

/**
 * Turns counts per month into a series for the given months.
 *
 * counts: Map of month to the number added in it, for any months
 * Returns [{ month, added, total }], where `total` includes everything added
 * up to the end of that month, also before the first month listed.
 */
export function growthSeries(counts, months) {
  let total = 0
  for (const [month, count] of counts) {
    if (month < months[0]) total += count
  }
  return months.map((month) => {
    const added = counts.get(month) ?? 0
    total += added
    return { month, added, total }
  })
}
