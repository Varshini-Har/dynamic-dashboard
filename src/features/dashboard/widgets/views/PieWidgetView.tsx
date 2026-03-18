import type { CustomerOrder } from '../../../orders/types'
import type { PieWidget } from '../../types'
import { fieldLabel, getFieldValue } from '../../../orders/fields'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#54bd95', '#60a5fa', '#f59e0b', '#a78bfa', '#f472b6', '#34d399', '#fb7185']

function buildPie(orders: CustomerOrder[], key: PieWidget['key']) {
  const map = new Map<string, number>()
  for (const o of orders) {
    const raw = getFieldValue(o, key)
    const label = raw instanceof Date ? raw.toLocaleDateString() : String(raw)
    map.set(label, (map.get(label) ?? 0) + 1)
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function PieWidgetView({ widget, orders }: { widget: PieWidget; orders: CustomerOrder[] }) {
  const data = buildPie(orders, widget.key)
  return (
    <div style={{ height: 320 }}>
      <div className="row" style={{ marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 750, fontSize: 16 }}>{widget.title || 'Untitled'}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {fieldLabel(widget.key)}
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip />
          {widget.showLegend ? <Legend /> : null}
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={110} label>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

