import { useMemo, useState } from 'react'
import type { DateRangePreset } from '../../utils/dateRange'
import type { OrderFieldKey } from '../orders/types'
import { ORDER_FIELDS } from '../orders/fields'
import type { DashboardConfig } from './types'
import { createWidget } from './widgetFactory'

type WidgetChoice =
  | { type: 'kpi'; enabled: boolean; title: string; metric: OrderFieldKey; aggregation: 'sum' | 'avg' | 'count'; format: 'number' | 'currency'; precision: number; w: number; h: number }
  | { type: 'pie'; enabled: boolean; title: string; key: OrderFieldKey; showLegend: boolean; w: number; h: number }
  | { type: 'bar' | 'line' | 'area' | 'scatter'; enabled: boolean; title: string; xKey: OrderFieldKey; yKey: OrderFieldKey; color: string; w: number; h: number }
  | { type: 'table'; enabled: boolean; title: string; columns: OrderFieldKey[]; pageSize: 5 | 10 | 15; w: number; h: number }

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function GenerateDashboardModal({
  open,
  datePreset,
  onClose,
  onGenerate,
}: {
  open: boolean
  datePreset: DateRangePreset
  onClose: () => void
  onGenerate: (cfg: DashboardConfig) => void
}) {
  const fieldOptions = ORDER_FIELDS

  const [choices, setChoices] = useState<WidgetChoice[]>(() => [
    {
      type: 'kpi',
      enabled: true,
      title: 'Total revenue',
      metric: 'totalAmount',
      aggregation: 'sum',
      format: 'currency',
      precision: 2,
      w: 2,
      h: 2,
    },
    {
      type: 'kpi',
      enabled: true,
      title: 'Total orders',
      metric: 'orderId',
      aggregation: 'count',
      format: 'number',
      precision: 0,
      w: 2,
      h: 2,
    },
    {
      type: 'pie',
      enabled: true,
      title: 'Orders by status',
      key: 'status',
      showLegend: true,
      w: 4,
      h: 4,
    },
    {
      type: 'bar',
      enabled: true,
      title: 'Revenue by product',
      xKey: 'product',
      yKey: 'totalAmount',
      color: '#54bd95',
      w: 8,
      h: 5,
    },
    {
      type: 'table',
      enabled: true,
      title: 'Recent orders',
      columns: ['customerName', 'product', 'quantity', 'unitPrice', 'totalAmount', 'status', 'createdBy', 'orderDate'],
      pageSize: 10,
      w: 12,
      h: 6,
    },
  ])

  const enabledCount = useMemo(() => choices.filter((c) => c.enabled).length, [choices])

  if (!open) return null

  const update = <T extends WidgetChoice>(idx: number, next: T) => {
    setChoices((prev) => prev.map((c, i) => (i === idx ? next : c)))
  }

  const generate = () => {
    const widgets: DashboardConfig['widgets'] = []

    // simple auto-placement row by row on 12-col grid
    let cursorX = 0
    let cursorY = 0
    const nextRow = () => {
      cursorX = 0
      cursorY += 1
    }

    const place = (w: { w: number; h: number }) => {
      if (cursorX + w.w > 12) nextRow()
      const x = cursorX
      const y = cursorY
      cursorX += w.w
      return { x, y }
    }

    for (const c of choices) {
      if (!c.enabled) continue

      const pos = place(c)
      if (c.type === 'kpi') {
        const w = createWidget('kpi')
        Object.assign(w, {
          title: c.title,
          metric: c.metric,
          aggregation: c.aggregation,
          format: c.format,
          precision: c.precision,
          w: c.w,
          h: c.h,
          x: pos.x,
          y: pos.y,
        })
        widgets.push(w)
      } else if (c.type === 'pie') {
        const w = createWidget('pie')
        Object.assign(w, {
          title: c.title,
          key: c.key,
          showLegend: c.showLegend,
          w: c.w,
          h: c.h,
          x: pos.x,
          y: pos.y,
        })
        widgets.push(w)
      } else if (c.type === 'table') {
        const w = createWidget('table')
        Object.assign(w, {
          title: c.title,
          columns: c.columns.length ? c.columns : ['customerName'],
          pageSize: c.pageSize,
          sort: { key: 'orderDate', dir: 'desc' as const },
          w: c.w,
          h: c.h,
          x: pos.x,
          y: pos.y,
        })
        widgets.push(w)
      } else {
        const w = createWidget(c.type)
        Object.assign(w, {
          title: c.title,
          xKey: c.xKey,
          yKey: c.yKey,
          color: c.color,
          w: c.w,
          h: c.h,
          x: pos.x,
          y: pos.y,
        })
        widgets.push(w)
      }
    }

    onGenerate({ datePreset, widgets })
  }

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__panel card">
        <div className="row" style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
          <div>
            <div className="h1" style={{ margin: 0 }}>
              Auto-generate dashboard
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              Pick widgets and choose width/height in columns/rows (Desktop grid = 12 columns).
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn--primary" onClick={generate} disabled={enabledCount === 0}>
              Generate
            </button>
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gap: 12 }}>
          {choices.map((c, idx) => (
            <div key={idx} className="card" style={{ padding: 12, background: 'rgba(255,255,255,0.04)' }}>
              <div className="row">
                <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={c.enabled}
                    onChange={() => update(idx, { ...c, enabled: !c.enabled } as any)}
                  />
                  <div style={{ fontWeight: 750 }}>
                    {c.type.toUpperCase()} — {c.title}
                  </div>
                </label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div className="field" style={{ margin: 0, width: 140 }}>
                    <label className="label">Width (cols)</label>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      max={12}
                      value={c.w}
                      onChange={(e) => update(idx, { ...c, w: clamp(Number(e.target.value), 1, 12) } as any)}
                      disabled={!c.enabled}
                    />
                  </div>
                  <div className="field" style={{ margin: 0, width: 140 }}>
                    <label className="label">Height (rows)</label>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      max={12}
                      value={c.h}
                      onChange={(e) => update(idx, { ...c, h: clamp(Number(e.target.value), 1, 12) } as any)}
                      disabled={!c.enabled}
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <div className="field">
                  <label className="label">Widget title</label>
                  <input className="input" value={c.title} onChange={(e) => update(idx, { ...c, title: e.target.value } as any)} disabled={!c.enabled} />
                </div>

                {c.type === 'table' ? (
                  <div className="field">
                    <label className="label">Choose columns</label>
                    <div style={{ display: 'grid', gap: 6, padding: 10, border: '1px solid var(--border)', borderRadius: 12 }}>
                      {fieldOptions.map((f) => {
                        const checked = c.columns.includes(f.key)
                        return (
                          <label key={f.key} style={{ display: 'flex', gap: 8, alignItems: 'center', color: checked ? 'var(--text)' : 'var(--muted)' }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={!c.enabled}
                              onChange={() => {
                                const next = checked ? c.columns.filter((x) => x !== f.key) : [...c.columns, f.key]
                                update(idx, { ...c, columns: next.length ? next : [f.key] })
                              }}
                            />
                            {f.label}
                          </label>
                        )
                      })}
                    </div>

                    <div className="field" style={{ marginTop: 10 }}>
                      <label className="label">Pagination</label>
                      <select
                        className="select"
                        value={c.pageSize}
                        onChange={(e) => update(idx, { ...c, pageSize: Number(e.target.value) as any })}
                        disabled={!c.enabled}
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                      </select>
                    </div>
                  </div>
                ) : c.type === 'kpi' ? (
                  <>
                    <div className="grid-2">
                      <div className="field">
                        <label className="label">Metric</label>
                        <select className="select" value={c.metric} onChange={(e) => update(idx, { ...c, metric: e.target.value as any })} disabled={!c.enabled}>
                          {fieldOptions.map((f) => (
                            <option key={f.key} value={f.key}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label className="label">Aggregation</label>
                        <select
                          className="select"
                          value={c.aggregation}
                          onChange={(e) => update(idx, { ...c, aggregation: e.target.value as any })}
                          disabled={!c.enabled}
                        >
                          <option value="sum">Sum</option>
                          <option value="avg">Average</option>
                          <option value="count">Count</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid-2">
                      <div className="field">
                        <label className="label">Format</label>
                        <select className="select" value={c.format} onChange={(e) => update(idx, { ...c, format: e.target.value as any })} disabled={!c.enabled}>
                          <option value="number">Number</option>
                          <option value="currency">Currency</option>
                        </select>
                      </div>
                      <div className="field">
                        <label className="label">Precision</label>
                        <input
                          className="input"
                          type="number"
                          min={0}
                          max={6}
                          value={c.precision}
                          onChange={(e) => update(idx, { ...c, precision: clamp(Number(e.target.value), 0, 6) } as any)}
                          disabled={!c.enabled}
                        />
                      </div>
                    </div>
                  </>
                ) : c.type === 'pie' ? (
                  <div className="grid-2">
                    <div className="field">
                      <label className="label">Data</label>
                      <select className="select" value={c.key} onChange={(e) => update(idx, { ...c, key: e.target.value as any })} disabled={!c.enabled}>
                        {fieldOptions.map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label className="label">Legend</label>
                      <select
                        className="select"
                        value={c.showLegend ? 'yes' : 'no'}
                        onChange={(e) => update(idx, { ...c, showLegend: e.target.value === 'yes' } as any)}
                        disabled={!c.enabled}
                      >
                        <option value="yes">Show</option>
                        <option value="no">Hide</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid-2">
                    <div className="field">
                      <label className="label">X Axis</label>
                      <select className="select" value={c.xKey} onChange={(e) => update(idx, { ...c, xKey: e.target.value as any })} disabled={!c.enabled}>
                        {fieldOptions.map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label className="label">Y Axis</label>
                      <select className="select" value={c.yKey} onChange={(e) => update(idx, { ...c, yKey: e.target.value as any })} disabled={!c.enabled}>
                        {fieldOptions.map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

