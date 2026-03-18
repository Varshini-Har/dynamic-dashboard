import { useMemo } from 'react'
import type { AnyWidget, ChartWidget, KpiWidget, PieWidget, TableWidget, WidgetType } from './types'
import { ORDER_FIELDS, fieldLabel, isNumericField } from '../orders/fields'

function clamp(n: number, min: number) {
  return Math.max(min, n)
}

export function WidgetSettingsPanel({
  widget,
  onChange,
  onClose,
}: {
  widget: AnyWidget
  onChange: (next: AnyWidget) => void
  onClose: () => void
}) {
  const typeLabel = useMemo(() => {
    const map: Record<WidgetType, string> = {
      kpi: 'KPI',
      table: 'Table',
      bar: 'Bar chart',
      line: 'Line chart',
      area: 'Area chart',
      scatter: 'Scatter plot',
      pie: 'Pie chart',
    }
    return map[widget.type]
  }, [widget.type])

  return (
    <aside className="drawer card">
      <div className="row" style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 750 }}>Widget Settings</div>
        <button className="btn btn--ghost" onClick={onClose}>
          Close
        </button>
      </div>

      <div style={{ padding: 12, display: 'grid', gap: 10 }}>
        <div className="field">
          <label className="label">Widget title</label>
          <input className="input" value={widget.title} onChange={(e) => onChange({ ...widget, title: e.target.value })} />
        </div>
        <div className="field">
          <label className="label">Widget type</label>
          <input className="input" value={typeLabel} readOnly />
        </div>
        <div className="field">
          <label className="label">Description</label>
          <textarea
            className="input"
            rows={3}
            value={widget.description ?? ''}
            onChange={(e) => onChange({ ...widget, description: e.target.value })}
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="label">Width (Columns)</label>
            <input
              className="input"
              type="number"
              min={1}
              value={widget.w}
              onChange={(e) => onChange({ ...widget, w: clamp(Number(e.target.value), 1) })}
            />
          </div>
          <div className="field">
            <label className="label">Height (Rows)</label>
            <input
              className="input"
              type="number"
              min={1}
              value={widget.h}
              onChange={(e) => onChange({ ...widget, h: clamp(Number(e.target.value), 1) })}
            />
          </div>
        </div>

        {widget.type === 'kpi' ? (
          <KpiSettings widget={widget} onChange={onChange} />
        ) : widget.type === 'pie' ? (
          <PieSettings widget={widget} onChange={onChange} />
        ) : widget.type === 'table' ? (
          <TableSettings widget={widget} onChange={onChange} />
        ) : (
          <ChartSettings widget={widget} onChange={onChange} />
        )}
      </div>
    </aside>
  )
}

function KpiSettings({ widget, onChange }: { widget: KpiWidget; onChange: (next: AnyWidget) => void }) {
  const numeric = isNumericField(widget.metric)
  return (
    <>
      <div className="field">
        <label className="label">Select metric</label>
        <select className="select" value={widget.metric} onChange={(e) => onChange({ ...widget, metric: e.target.value as any })}>
          {ORDER_FIELDS.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid-2">
        <div className="field">
          <label className="label">Aggregation</label>
          <select
            className="select"
            value={numeric ? widget.aggregation : 'count'}
            onChange={(e) => onChange({ ...widget, aggregation: e.target.value as any })}
            disabled={!numeric}
          >
            <option value="sum">Sum</option>
            <option value="avg">Average</option>
            <option value="count">Count</option>
          </select>
        </div>
        <div className="field">
          <label className="label">Data format</label>
          <select className="select" value={widget.format} onChange={(e) => onChange({ ...widget, format: e.target.value as any })}>
            <option value="number">Number</option>
            <option value="currency">Currency</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label className="label">Decimal Precision</label>
        <input
          className="input"
          type="number"
          min={0}
          value={widget.precision}
          onChange={(e) => onChange({ ...widget, precision: clamp(Number(e.target.value), 0) })}
        />
      </div>
    </>
  )
}

function ChartSettings({ widget, onChange }: { widget: ChartWidget; onChange: (next: AnyWidget) => void }) {
  const colorOk = widget.color ? /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(widget.color) : true
  return (
    <>
      <div className="grid-2">
        <div className="field">
          <label className="label">Choose X - Axis data</label>
          <select className="select" value={widget.xKey} onChange={(e) => onChange({ ...widget, xKey: e.target.value as any })}>
            {ORDER_FIELDS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="label">Choose Y - Axis data</label>
          <select className="select" value={widget.yKey} onChange={(e) => onChange({ ...widget, yKey: e.target.value as any })}>
            {ORDER_FIELDS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label className="label">Chart color (HEX)</label>
          <input className="input" value={widget.color ?? ''} onChange={(e) => onChange({ ...widget, color: e.target.value })} />
          {!colorOk ? <div className="field__error">Colors must be valid HEX code</div> : null}
        </div>
        <div className="field">
          <label className="label">Show data label</label>
          <select
            className="select"
            value={widget.showLabels ? 'yes' : 'no'}
            onChange={(e) => onChange({ ...widget, showLabels: e.target.value === 'yes' })}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
      </div>
    </>
  )
}

function PieSettings({ widget, onChange }: { widget: PieWidget; onChange: (next: AnyWidget) => void }) {
  return (
    <>
      <div className="field">
        <label className="label">Choose chart data</label>
        <select className="select" value={widget.key} onChange={(e) => onChange({ ...widget, key: e.target.value as any })}>
          {ORDER_FIELDS.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="label">Show legend</label>
        <select
          className="select"
          value={widget.showLegend ? 'yes' : 'no'}
          onChange={(e) => onChange({ ...widget, showLegend: e.target.value === 'yes' })}
        >
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </select>
      </div>
    </>
  )
}

function TableSettings({ widget, onChange }: { widget: TableWidget; onChange: (next: AnyWidget) => void }) {
  const options = ORDER_FIELDS
  const sortKey = widget.sort?.key ?? ''
  const sortDir = widget.sort?.dir ?? 'asc'

  return (
    <>
      <div className="field">
        <label className="label">Choose columns</label>
        <div style={{ display: 'grid', gap: 6, padding: 10, border: '1px solid var(--border)', borderRadius: 12 }}>
          {options.map((o) => {
            const checked = widget.columns.includes(o.key)
            return (
              <label key={o.key} style={{ display: 'flex', gap: 8, alignItems: 'center', color: checked ? 'var(--text)' : 'var(--muted)' }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked ? widget.columns.filter((c) => c !== o.key) : [...widget.columns, o.key]
                    onChange({ ...widget, columns: next.length ? next : [o.key] })
                  }}
                />
                {o.label}
              </label>
            )
          })}
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label className="label">Sort by</label>
          <select
            className="select"
            value={sortKey}
            onChange={(e) => {
              const k = e.target.value as any
              if (!k) onChange({ ...widget, sort: null })
              else onChange({ ...widget, sort: { key: k, dir: sortDir } })
            }}
          >
            <option value="">None</option>
            {options.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="label">Direction</label>
          <select
            className="select"
            value={sortDir}
            onChange={(e) => onChange({ ...widget, sort: sortKey ? { key: sortKey as any, dir: e.target.value as any } : null })}
            disabled={!sortKey}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label className="label">Pagination</label>
        <select className="select" value={widget.pageSize ?? 10} onChange={(e) => onChange({ ...widget, pageSize: Number(e.target.value) as any })}>
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
        </select>
      </div>

      <div className="muted" style={{ fontSize: 12 }}>
        Columns selected: {widget.columns.map(fieldLabel).join(', ')}
      </div>
    </>
  )
}

