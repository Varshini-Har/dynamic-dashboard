import { useMemo, useState } from 'react'
import type { CustomerOrder } from '../../../orders/types'
import type { TableWidget } from '../../types'
import { fieldLabel, getFieldValue } from '../../../orders/fields'

function toSortable(v: unknown) {
  if (v instanceof Date) return v.getTime()
  if (typeof v === 'number') return v
  return String(v).toLowerCase()
}

export function TableWidgetView({ widget, orders }: { widget: TableWidget; orders: CustomerOrder[] }) {
  const [page, setPage] = useState(1)
  const pageSize = widget.pageSize ?? 10

  const rows = useMemo(() => {
    let list = [...orders]
    if (widget.sort?.key) {
      const { key, dir } = widget.sort
      list.sort((a, b) => {
        const av = toSortable(getFieldValue(a, key))
        const bv = toSortable(getFieldValue(b, key))
        const cmp = av < bv ? -1 : av > bv ? 1 : 0
        return dir === 'asc' ? cmp : -cmp
      })
    }
    return list
  }, [orders, widget.sort])

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <div>
      <div className="row" style={{ marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 750, fontSize: 16 }}>{widget.title || 'Untitled'}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {widget.columns.map(fieldLabel).join(' • ')}
          </div>
        </div>
        <div className="muted" style={{ fontSize: 12 }}>
          {rows.length} rows
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              {widget.columns.map((c) => (
                <th key={c}>{fieldLabel(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((o) => (
              <tr key={o.id}>
                {widget.columns.map((c) => {
                  const v = getFieldValue(o, c)
                  const text = v instanceof Date ? v.toLocaleString() : typeof v === 'number' ? String(v) : v
                  return <td key={c}>{text}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row" style={{ marginTop: 10 }}>
        <div className="muted" style={{ fontSize: 12 }}>
          Page {safePage} / {totalPages}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Prev
          </button>
          <button
            className="btn"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

