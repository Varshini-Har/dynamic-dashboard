import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Responsive, useContainerWidth, type LayoutItem, type ResponsiveLayouts } from 'react-grid-layout'
import { dashboardStore } from '../features/dashboard/dashboardStore'
import type { DashboardConfig } from '../features/dashboard/types'
import { presetToRange, type DateRangePreset, inRange } from '../utils/dateRange'
import { useOrders } from '../features/orders/useOrders'
import { WidgetRenderer } from '../features/dashboard/widgets/WidgetRenderer'
import { GenerateDashboardModal } from '../features/dashboard/GenerateDashboardModal'

const PRESETS: { id: DateRangePreset; tKey: string }[] = [
  { id: 'all', tKey: 'dashboard.allTime' },
  { id: 'today', tKey: 'dashboard.today' },
  { id: 'last7', tKey: 'dashboard.last7' },
  { id: 'last30', tKey: 'dashboard.last30' },
  { id: 'last90', tKey: 'dashboard.last90' },
]

export function DashboardPage() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<DashboardConfig | null>(null)
  const [genOpen, setGenOpen] = useState(false)

  const cfg = useMemo(() => {
    void version
    return dashboardStore.load()
  }, [version])

  const effectiveCfg = draft ?? cfg
  const datePreset: DateRangePreset = effectiveCfg?.datePreset ?? 'all'

  const allOrders = useOrders()
  const orders = useMemo(() => {
    const { from, to } = presetToRange(datePreset)
    return allOrders.filter((o) => inRange(new Date(o.createdAt), from, to))
  }, [datePreset, allOrders])

  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1200 })

  const layouts = useMemo(() => {
    const toItem = (w: any): LayoutItem => ({ i: w.id, x: w.x, y: w.y, w: w.w, h: w.h })
    const lg = (effectiveCfg?.widgets ?? []).map(toItem)
    const out: ResponsiveLayouts = { lg, md: lg, sm: lg, xs: lg, xxs: lg }
    return out
  }, [effectiveCfg?.widgets])

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="row">
        <div>
          <h1 className="h1">{t('dashboard.title')}</h1>
          <div className="muted">Build your own dashboard with widgets.</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn"
            onClick={() => {
              if (allOrders.length === 0) {
                alert('No orders found. Create or seed some orders first.')
                return
              }
              setGenOpen(true)
            }}
          >
            Auto-generate
          </button>
          {effectiveCfg && effectiveCfg.widgets.length > 0 ? (
            !editing ? (
              <button
                className="btn btn--primary"
                onClick={() => {
                  setDraft(structuredClone(effectiveCfg) as DashboardConfig)
                  setEditing(true)
                }}
              >
                Edit layout
              </button>
            ) : (
              <>
                <button
                  className="btn btn--primary"
                  onClick={() => {
                    if (!draft) return
                    dashboardStore.save(draft)
                    setDraft(null)
                    setEditing(false)
                    setVersion((v) => v + 1)
                  }}
                >
                  Save layout
                </button>
                <button
                  className="btn btn--ghost"
                  onClick={() => {
                    setDraft(null)
                    setEditing(false)
                  }}
                >
                  Cancel
                </button>
              </>
            )
          ) : null}
          <button className="btn" onClick={() => nav('/dashboard/configure')}>
            {t('common.configureDashboard')}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div className="field" style={{ margin: 0, maxWidth: 240 }}>
            <label className="label">{t('dashboard.showDataFor')}</label>
            <select
              className="select"
              value={datePreset}
              onChange={(e) => {
                const next = e.target.value as DateRangePreset
                if (editing && draft) {
                  setDraft({ ...draft, datePreset: next })
                } else {
                  const nextCfg: DashboardConfig = cfg ?? { datePreset: next, widgets: [] }
                  nextCfg.datePreset = next
                  dashboardStore.save(nextCfg)
                  setVersion((v) => v + 1)
                }
              }}
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {t(p.tKey)}
                </option>
              ))}
            </select>
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            {orders.length} orders in range
          </div>
        </div>
      </div>

      {!effectiveCfg || effectiveCfg.widgets.length === 0 ? (
        <div className="card" style={{ padding: 16 }}>
          <div className="muted">{t('dashboard.empty')}</div>
        </div>
      ) : (
        <div className="card" style={{ padding: 12 }}>
          <div ref={containerRef}>
            {mounted ? (
              <Responsive
                width={width}
                layouts={layouts}
                cols={{ lg: 12, md: 8, sm: 4, xs: 4, xxs: 4 }}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                rowHeight={60}
                margin={[12, 12]}
                containerPadding={[0, 0]}
                dragConfig={{ enabled: editing, bounded: true, threshold: 3 }}
                resizeConfig={{ enabled: editing, handles: ['se'] }}
                onLayoutChange={(layout) => {
                  if (!editing) return
                  setDraft((prev) => {
                    const current = prev ?? structuredClone(effectiveCfg) as DashboardConfig
                    return {
                      ...current,
                      widgets: current.widgets.map((w) => {
                        const li = layout.find((x) => x.i === w.id)
                        if (!li) return w
                        return { ...w, x: li.x, y: li.y, w: li.w, h: li.h }
                      }),
                    }
                  })
                }}
              >
                {effectiveCfg.widgets.map((w) => (
                  <div key={w.id}>
                    <div className="widget" style={{ height: '100%' }}>
                      <div className="widget__body">
                        <WidgetRenderer widget={w} orders={orders} />
                      </div>
                    </div>
                  </div>
                ))}
              </Responsive>
            ) : null}
          </div>
        </div>
      )}

      <GenerateDashboardModal
        open={genOpen}
        datePreset={datePreset}
        onClose={() => setGenOpen(false)}
        onGenerate={(next) => {
          dashboardStore.save(next)
          setGenOpen(false)
          setDraft(null)
          setEditing(false)
          setVersion((v) => v + 1)
        }}
      />
    </div>
  )
}

