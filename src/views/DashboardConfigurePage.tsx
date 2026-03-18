import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  Responsive,
  useContainerWidth,
  type Layout,
  type LayoutItem,
  type ResponsiveLayouts,
} from 'react-grid-layout'
import { dashboardStore } from '../features/dashboard/dashboardStore'
import type { AnyWidget, DashboardConfig, WidgetType } from '../features/dashboard/types'
import { createWidget } from '../features/dashboard/widgetFactory'
import { WidgetSettingsPanel } from '../features/dashboard/WidgetSettingsPanel'
import { type DateRangePreset } from '../utils/dateRange'
import { WidgetRenderer } from '../features/dashboard/widgets/WidgetRenderer'
import { useOrders } from '../features/orders/useOrders'
import { inRange, presetToRange } from '../utils/dateRange'

const PALETTE: { group: string; items: { type: WidgetType; label: string }[] }[] = [
  {
    group: 'Charts',
    items: [
      { type: 'bar', label: 'Bar Chart' },
      { type: 'line', label: 'Line Chart' },
      { type: 'pie', label: 'Pie Chart' },
      { type: 'area', label: 'Area Chart' },
      { type: 'scatter', label: 'Scatter Plot' },
    ],
  },
  { group: 'Tables', items: [{ type: 'table', label: 'Table' }] },
  { group: 'KPIs', items: [{ type: 'kpi', label: 'KPI Value' }] },
]

const PRESETS: { id: DateRangePreset; label: string }[] = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: 'last7', label: 'Last 7 Days' },
  { id: 'last30', label: 'Last 30 Days' },
  { id: 'last90', label: 'Last 90 Days' },
]

export function DashboardConfigurePage() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const importRef = useRef<HTMLInputElement | null>(null)

  const [cfg, setCfg] = useState<DashboardConfig>(() => dashboardStore.load() ?? { datePreset: 'all', widgets: [] })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dragType, setDragType] = useState<WidgetType | null>(null)

  const selected = useMemo(() => cfg.widgets.find((w) => w.id === selectedId) ?? null, [cfg.widgets, selectedId])

  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1200 })

  const layouts = useMemo(() => {
    const toItem = (w: AnyWidget): LayoutItem => ({ i: w.id, x: w.x, y: w.y, w: w.w, h: w.h })
    const lg = cfg.widgets.map(toItem)
    const out: ResponsiveLayouts = { lg, md: lg, sm: lg, xs: lg, xxs: lg }
    return out
  }, [cfg.widgets])

  const allOrders = useOrders()
  const orders = useMemo(() => {
    const { from, to } = presetToRange(cfg.datePreset)
    return allOrders.filter((o) => inRange(new Date(o.createdAt), from, to))
  }, [allOrders, cfg.datePreset])

  const droppingItem = useMemo<LayoutItem>(() => ({ i: '__dropping__', x: 0, y: 0, w: 4, h: 4 }), [])

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="row">
        <div>
          <h1 className="h1">{t('common.configureDashboard')}</h1>
          <div className="muted">Drag widgets from the left palette onto the canvas.</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              try {
                const text = await f.text()
                const parsed = JSON.parse(text) as DashboardConfig
                if (!parsed || !Array.isArray(parsed.widgets)) throw new Error('Invalid file')
                setCfg(parsed)
                setSelectedId(null)
              } catch {
                alert('Invalid configuration file.')
              } finally {
                e.target.value = ''
              }
            }}
          />
          <button
            className="btn"
            onClick={() => {
              const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'dashboard-config.json'
              a.click()
              URL.revokeObjectURL(url)
            }}
          >
            Export JSON
          </button>
          <button className="btn" onClick={() => importRef.current?.click()}>
            Import JSON
          </button>
          <button className="btn btn--ghost" onClick={() => nav('/dashboard')}>
            {t('common.cancel')}
          </button>
          <button
            className="btn btn--primary"
            onClick={() => {
              dashboardStore.save(cfg)
              nav('/dashboard')
            }}
          >
            {t('dashboard.saveConfiguration')}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div className="field" style={{ margin: 0, maxWidth: 240 }}>
            <label className="label">{t('dashboard.showDataFor')}</label>
            <select className="select" value={cfg.datePreset} onChange={(e) => setCfg((c) => ({ ...c, datePreset: e.target.value as DateRangePreset }))}>
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            Canvas is configured for 12 columns (Desktop). Tablet uses 8 and Mobile uses 4.
          </div>
        </div>
      </div>

      <div className="dash-config">
        <aside className="card dash-config__palette">
          <div style={{ padding: 12, borderBottom: '1px solid var(--border)', fontWeight: 750 }}>{t('dashboard.widgetPalette')}</div>
          <div style={{ padding: 12, display: 'grid', gap: 12 }}>
            {PALETTE.map((g) => (
              <div key={g.group} style={{ display: 'grid', gap: 6 }}>
                <div className="muted" style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {g.group}
                </div>
                {g.items.map((it) => (
                  <div
                    key={it.type}
                    className="palette-item"
                    draggable
                    onDragStart={(e) => {
                      setDragType(it.type)
                      e.dataTransfer.setData('text/plain', it.type)
                      e.dataTransfer.effectAllowed = 'copy'
                    }}
                    onDragEnd={() => setDragType(null)}
                    onDoubleClick={() => {
                      const w = createWidget(it.type)
                      setCfg((c) => ({ ...c, widgets: [...c.widgets, w] }))
                      setSelectedId(w.id)
                    }}
                    title="Drag onto canvas (double click to add)"
                  >
                    <div style={{ fontWeight: 650 }}>{it.label}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {it.type.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </aside>

        <section className="card dash-config__canvas">
          <div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 750 }}>Dashboard Canvas</div>
            <div className="muted" style={{ fontSize: 12 }}>
              Tip: hover a widget to access Settings/Delete. Dragging is allowed only inside this grid.
            </div>
          </div>

          <div style={{ padding: 12 }}>
            <div ref={containerRef}>
              {mounted ? (
                <Responsive
                  width={width}
                  className="layout"
                  layouts={layouts}
                  cols={{ lg: 12, md: 8, sm: 4, xs: 4, xxs: 4 }}
                  breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                  rowHeight={60}
                  margin={[12, 12]}
                  containerPadding={[0, 0]}
                  droppingItem={droppingItem}
                  dragConfig={{ enabled: true, bounded: true, handle: '.widget__drag', threshold: 3 }}
                  resizeConfig={{ enabled: true, handles: ['se'] }}
                  dropConfig={{
                    enabled: true,
                    defaultItem: { w: 4, h: 4 },
                    onDragOver: (e) => {
                      try {
                        const dt = (e.dataTransfer?.getData('text/plain') ?? '') as WidgetType
                        if (dt) setDragType(dt)
                      } catch {
                        // ignore
                      }
                    },
                  }}
                  onDrop={(_layout: Layout, item) => {
                    if (!item) return
                    const type = dragType ?? 'kpi'
                    const w = createWidget(type)
                    w.x = item.x
                    w.y = item.y
                    w.w = item.w
                    w.h = item.h
                    setCfg((c) => ({ ...c, widgets: [...c.widgets, w] }))
                    setSelectedId(w.id)
                  }}
                  onLayoutChange={(layout: Layout) => {
                    setCfg((c) => ({
                      ...c,
                      widgets: c.widgets.map((w) => {
                        const li = layout.find((x) => x.i === w.id)
                        if (!li) return w
                        return { ...w, x: li.x, y: li.y, w: li.w, h: li.h }
                      }),
                    }))
                  }}
                >
                  {cfg.widgets.map((w) => (
                    <div key={w.id}>
                      <div className={`widget ${selectedId === w.id ? 'widget--selected' : ''}`} onClick={() => setSelectedId(w.id)}>
                        <div className="widget__top">
                          <div className="widget__drag" title="Drag">
                            ⋮⋮
                          </div>
                          <div className="widget__actions">
                            <button className="btn btn--ghost" onClick={() => setSelectedId(w.id)} title="Settings">
                              {t('common.settings')}
                            </button>
                            <button
                              className="btn btn--ghost"
                              onClick={() => {
                                const ok = confirm('Remove this widget?')
                                if (!ok) return
                                setCfg((c) => ({ ...c, widgets: c.widgets.filter((x) => x.id !== w.id) }))
                                if (selectedId === w.id) setSelectedId(null)
                              }}
                              title="Delete"
                            >
                              {t('common.delete')}
                            </button>
                          </div>
                        </div>
                        <div className="widget__body">
                          <WidgetRenderer widget={w} orders={orders} />
                        </div>
                      </div>
                    </div>
                  ))}
                </Responsive>
              ) : null}
            </div>

            {cfg.widgets.length === 0 ? (
              <div className="muted" style={{ padding: 14 }}>
                Drop widgets here.
              </div>
            ) : null}
          </div>
        </section>
      </div>

      {selected ? (
        <WidgetSettingsPanel
          widget={selected}
          onClose={() => setSelectedId(null)}
          onChange={(next) => setCfg((c) => ({ ...c, widgets: c.widgets.map((w) => (w.id === next.id ? next : w)) }))}
        />
      ) : null}
    </div>
  )
}

