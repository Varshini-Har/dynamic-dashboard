import type { CustomerOrder } from '../../../orders/types'
import type { KpiWidget } from '../../types'
import { getFieldValue, isNumericField, fieldLabel } from '../../../orders/fields'

function formatNumber(n: number, precision: number) {
  return n.toFixed(precision)
}

export function KpiWidgetView({ widget, orders }: { widget: KpiWidget; orders: CustomerOrder[] }) {
  const numeric = isNumericField(widget.metric)
  const agg = numeric ? widget.aggregation : 'count'

  const values = numeric
    ? orders.map((o) => Number(getFieldValue(o, widget.metric))).filter((v) => Number.isFinite(v))
    : []

  let result = 0
  if (agg === 'count') result = orders.length
  else if (agg === 'sum') result = values.reduce((a, b) => a + b, 0)
  else if (agg === 'avg') result = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0

  const display =
    widget.format === 'currency' ? `$${formatNumber(result, widget.precision)}` : formatNumber(result, widget.precision)

  return (
    <div>
      <div className="row">
        <div>
          <div style={{ fontWeight: 750, fontSize: 16 }}>{widget.title || 'Untitled'}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {fieldLabel(widget.metric)} • {agg.toUpperCase()}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 36, fontWeight: 800, marginTop: 10 }}>{display}</div>
      {widget.description ? <div className="muted">{widget.description}</div> : null}
    </div>
  )
}

