// A heading with a picture, a name and a tag, with a few facts beside it. Used
// for a person's account and for a mess.

import { Card } from './ui.jsx'

/** details: [[label, value], …] */
export default function DetailsCard({ picture, title, subtitle, tag, details, children }) {
  return (
    <Card padding="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          {picture}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-xl font-bold wrap-anywhere">{title}</p>
              {tag}
            </div>
            {subtitle && <p className="text-sm wrap-anywhere text-slate-500">{subtitle}</p>}
          </div>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {children}
    </Card>
  )
}
