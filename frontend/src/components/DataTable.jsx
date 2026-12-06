import { useState } from 'react'

const ALIGN = { right: 'text-right', center: 'text-center' }

const CELL =
  'border-b border-slate-300 px-3 py-2.5 max-sm:px-1.5 max-sm:first:pl-2 max-sm:last:pr-2'

const cellClass = (column) =>
  [CELL, ALIGN[column.align] ?? 'text-left', column.hideSmall && 'max-sm:hidden']
    .filter(Boolean)
    .join(' ')

/**
 * A table. `columns` is [{ key, label, align?, wrap?, hideSmall?, render?, span?, marksSelection? }].
 * When `onRowClick` is given, rows can be selected by click or keyboard.
 * `footer` is a totals row: [{ key, content, align?, colSpan? }].
 * `groupKey(row)` makes rows with the same key highlight together, on hover
 * and when one of them is selected.
 */
export default function DataTable({
  columns,
  rows,
  rowKey = (row) => row.id,
  selectedKey,
  onRowClick,
  emptyText = 'No records yet.',
  footer,
  groupKey,
  className = '',
}) {
  const [hovered, setHovered] = useState(null)
  const selectedRow = selectedKey != null ? rows.find((r) => rowKey(r) === selectedKey) : null
  const selectedGroup = selectedRow && groupKey ? groupKey(selectedRow) : null
  return (
    <div className={`overflow-x-auto rounded-lg border border-slate-200 ${className}`}>
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`sticky top-0 z-1 bg-slate-100 font-semibold text-slate-600 max-sm:align-bottom sm:whitespace-nowrap ${cellClass(column)}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:last-child>td]:border-b-0">
          {rows.map((row) => {
            const key = rowKey(row)
            const group = groupKey ? groupKey(row) : key
            const selected =
              selectedKey != null && (groupKey ? group === selectedGroup : key === selectedKey)
            const hover = onRowClick && group === hovered
            const tone = selected ? 'bg-blue-100' : hover ? 'bg-slate-50' : ''
            return (
              <tr
                key={key}
                className={`${onRowClick ? 'cursor-pointer' : ''} ${tone}`}
                onMouseEnter={() => setHovered(group)}
                onMouseLeave={() => setHovered(null)}
                aria-selected={onRowClick ? selected : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick && (() => onRowClick(row))}
                onKeyDown={
                  onRowClick &&
                  ((event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onRowClick(row)
                    }
                  })
                }
              >
                {columns.map((column) => {
                  // A column with `span` joins cells of several rows into one;
                  // `span(row)` is the row count, or 0 where the cell is covered.
                  const span = column.span ? column.span(row) : 1
                  if (span === 0) return null
                  const content = column.render ? column.render(row) : row[column.key]
                  return (
                    <td
                      key={column.key}
                      rowSpan={span > 1 ? span : undefined}
                      className={`${column.wrap ? 'min-w-18 sm:min-w-28' : 'whitespace-nowrap'} ${cellClass(column)} ${span > 1 ? 'align-middle' : ''} ${tone}`}
                    >
                      {column.marksSelection && key === selectedKey ? (
                        <span className="underline decoration-wavy decoration-red-500 decoration-2 underline-offset-4">
                          {content}
                        </span>
                      ) : (
                        content
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-7 text-center text-slate-500">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
        {footer && rows.length > 0 && (
          <tfoot>
            <tr>
              {footer.map((cell) => (
                <td
                  key={cell.key}
                  colSpan={cell.colSpan}
                  className={`sticky bottom-0 border-t border-blue-200 bg-blue-50 px-3 py-3 font-bold text-blue-700 max-sm:px-1.5 ${ALIGN[cell.align] ?? 'text-left'}`}
                >
                  {cell.content}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
