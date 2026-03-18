import type { AnyWidget, ChartWidget, KpiWidget, PieWidget, TableWidget, WidgetType } from './types'

function uuid() {
  if ('randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`
}

export function createWidget(type: 'kpi'): KpiWidget
export function createWidget(type: 'table'): TableWidget
export function createWidget(type: 'pie'): PieWidget
export function createWidget(type: 'bar' | 'line' | 'area' | 'scatter'): ChartWidget
export function createWidget(type: WidgetType): AnyWidget
export function createWidget(type: WidgetType): AnyWidget {
  const id = uuid()
  const base = {
    id,
    type,
    title: 'Untitled',
    description: '',
    x: 0,
    y: Infinity,
    w: 4,
    h: 4,
  }

  switch (type) {
    case 'kpi':
      return { ...base, type, w: 2, h: 2, metric: 'totalAmount', aggregation: 'sum', format: 'number', precision: 0 }
    case 'table':
      return { ...base, type, w: 6, h: 5, columns: ['customerName', 'product', 'totalAmount', 'status'] }
    case 'pie':
      return { ...base, type, w: 4, h: 4, key: 'status', showLegend: true }
    case 'bar':
    case 'line':
    case 'area':
    case 'scatter':
      return { ...base, type, w: 5, h: 5, xKey: 'product', yKey: 'totalAmount', color: '#54bd95', showLabels: false }
  }
}

