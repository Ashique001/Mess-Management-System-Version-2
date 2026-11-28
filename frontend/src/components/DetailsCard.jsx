// A heading with a picture and a tag, above a grid of facts. Used for a
// person's account and for a mess.

import { Card } from './ui.jsx'

/** details: [[label, value], …] */
export default function DetailsCard({ picture, title, subtitle, tag, details, children }) {
  return (
    <Card padding="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        {picture}
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold wrap-anywhere">{title}</p>
          {subtitle && <p className="text-sm wrap-anywhere text-slate-500">{subtitle}</p>}
        </div>
        {tag}
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-semibold wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </Card>
  )
}
