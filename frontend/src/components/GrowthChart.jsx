// A running total by month, as a line chart with a table view. Pointing at the
// chart, or using the arrow keys on it, shows one month's numbers.

import { useEffect, useRef, useState } from 'react'
import { countAxis, longMonth, shortMonth } from '../lib/chart.js'
import DataTable from './DataTable.jsx'
import { Button, Card } from './ui.jsx'

const HEIGHT = 240
const MARGIN = { top: 18, right: 44, bottom: 28, left: 40 }
const BOTTOM = HEIGHT - MARGIN.bottom
const LABEL_SPACE = 38
const TOOLTIP_HALF = 70

function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

function Marker({ cx, cy }) {
  return <circle cx={cx} cy={cy} r="4.5" strokeWidth="2" className="fill-blue-600 stroke-white" />
}

function Plot({ series, label }) {
  const [ref, width] = useWidth()
  const [active, setActive] = useState(null)

  const last = series.length - 1
  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right)
  const gap = plotWidth / Math.max(1, last)
  const axis = countAxis(Math.max(...series.map((item) => item.total)))

  const x = (index) => MARGIN.left + index * gap
  const y = (value) => BOTTOM - (value / axis.top) * (BOTTOM - MARGIN.top)
  const line = series.map((item, i) => `${i ? 'L' : 'M'}${x(i)},${y(item.total)}`).join('')
  // Every month name if they fit, otherwise every second or third one.
  const every = Math.max(1, Math.ceil(LABEL_SPACE / gap))
  const clamp = (index) => Math.min(last, Math.max(0, index))
  // The range may have become shorter since a month was picked.
  const shown = active === null ? null : clamp(active)

  const point = (event) => {
    const { left } = event.currentTarget.getBoundingClientRect()
    setActive(clamp(Math.round((event.clientX - left - MARGIN.left) / gap)))
  }

  const onKeyDown = (event) => {
    const from = shown ?? last
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(clamp(next))
  }

  return (
    <div ref={ref} className="relative h-60">
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          className="block touch-pan-y"
          role="img"
          aria-label={`${label}: ${series[last].total} in ${longMonth(series[last].month)}. Use the arrow keys to read each month.`}
          tabIndex={0}
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(last)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          {axis.ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={MARGIN.left + plotWidth}
                y1={y(tick)}
                y2={y(tick)}
                className={tick === 0 ? 'stroke-slate-300' : 'stroke-slate-100'}
              />
              <text
                x={MARGIN.left - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-slate-500 text-xs tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}
          {series.map(
            (item, i) =>
              (last - i) % every === 0 && (
                <text
                  key={item.month}
                  x={x(i)}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-slate-500 text-xs"
                >
                  {shortMonth(item.month)}
                </text>
              ),
          )}

          <path d={`${line}L${x(last)},${BOTTOM}L${x(0)},${BOTTOM}Z`} className="fill-blue-600/10" />
          <path
            d={line}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-blue-600"
          />

          {shown !== null && (
            <>
              <line
                x1={x(shown)}
                x2={x(shown)}
                y1={MARGIN.top}
                y2={BOTTOM}
                className="stroke-slate-400"
              />
              <Marker cx={x(shown)} cy={y(series[shown].total)} />
            </>
          )}
          <Marker cx={x(last)} cy={y(series[last].total)} />
          <text
            x={x(last) + 10}
            y={y(series[last].total) + 5}
            className="fill-slate-900 text-sm font-bold"
          >
            {series[last].total}
          </text>
        </svg>
      )}

      {shown !== null && width > 0 && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-center whitespace-nowrap shadow-md"
          style={{ left: Math.min(width - TOOLTIP_HALF, Math.max(TOOLTIP_HALF, x(shown))) }}
        >
          <div className="text-base font-bold">{series[shown].total}</div>
          <div className="text-xs text-slate-500">{longMonth(series[shown].month)}</div>
          <div className="text-xs text-slate-500">{series[shown].added} added</div>
        </div>
      )}
    </div>
  )
}

const COLUMNS = [
  { key: 'month', label: 'Month', render: (row) => longMonth(row.month) },
  { key: 'added', label: 'Added', align: 'right' },
  { key: 'total', label: 'Total', align: 'right' },
]

/** series: [{ month: 'YYYY-MM', added, total }], oldest first. */
export default function GrowthChart({ title, note, series }) {
  const [asTable, setAsTable] = useState(false)

  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold">{title}</h2>
          <p className="text-[13px] text-slate-500">{note}</p>
        </div>
        <Button size="sm" variant="plain" onClick={() => setAsTable(!asTable)}>
          {asTable ? 'Show chart' : 'Show table'}
        </Button>
      </div>
      {asTable ? (
        <DataTable
          className="max-h-60"
          columns={COLUMNS}
          rows={series}
          rowKey={(row) => row.month}
        />
      ) : (
        <Plot series={series} label={title} />
      )}
    </Card>
  )
}
