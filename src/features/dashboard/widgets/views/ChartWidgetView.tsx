import type { CustomerOrder } from '../../../orders/types'
import type { ChartWidget } from '../../types'
import { fieldLabel, getFieldValue, isNumericField } from '../../../orders/fields'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function normalizeX(v: unknown) {
  if (v instanceof Date) return v.toLocaleDateString()
  return String(v)
}

function buildSeries(orders: CustomerOrder[], xKey: ChartWidget['xKey'], yKey: ChartWidget['yKey']) {
  const yNumeric = isNumericField(yKey)
  const map = new Map<string, { x: string; y: number }>()
  for (const o of orders) {
    const x = normalizeX(getFieldValue(o, xKey))
    const y = yNumeric ? Number(getFieldValue(o, yKey)) : 1
    const prev = map.get(x)
    if (prev) prev.y += Number.isFinite(y) ? y : 0
    else map.set(x, { x, y: Number.isFinite(y) ? y : 0 })
  }
  return Array.from(map.values()).sort((a, b) => a.x.localeCompare(b.x))
}

export function ChartWidgetView({ widget, orders }: { widget: ChartWidget; orders: CustomerOrder[] }) {
  const data = buildSeries(orders, widget.xKey, widget.yKey)
  const color = widget.color && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(widget.color) ? widget.color : '#54bd95'

  return (
    <div style={{ height: 320 }}>
      <div className="row" style={{ marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 750, fontSize: 16 }}>{widget.title || 'Untitled'}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {fieldLabel(widget.xKey)} vs {fieldLabel(widget.yKey)}
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        {widget.type === 'bar' ? (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="y" fill={color} name={fieldLabel(widget.yKey)} />
          </BarChart>
        ) : widget.type === 'line' ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="y" stroke={color} dot={false} name={fieldLabel(widget.yKey)} />
          </LineChart>
        ) : widget.type === 'area' ? (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="y" stroke={color} fill={color} fillOpacity={0.2} name={fieldLabel(widget.yKey)} />
          </AreaChart>
        ) : (
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis
              dataKey="x"
              type="category"
              tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
              name={fieldLabel(widget.xKey)}
            />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} name={fieldLabel(widget.yKey)} />
            <Tooltip />
            <Scatter data={data} fill={color} name={fieldLabel(widget.yKey)} />
          </ScatterChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

