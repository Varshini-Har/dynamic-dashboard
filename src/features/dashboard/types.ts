import type { DateRangePreset } from '../../utils/dateRange'
import type { OrderFieldKey } from '../orders/types'

export type WidgetType =
  | 'kpi'
  | 'table'
  | 'bar'
  | 'line'
  | 'area'
  | 'scatter'
  | 'pie'

export type BaseWidget = {
  id: string
  type: WidgetType
  title: string
  description?: string
  w: number
  h: number
  x: number
  y: number
}

export type KpiWidget = BaseWidget & {
  type: 'kpi'
  metric: OrderFieldKey
  aggregation: 'sum' | 'avg' | 'count'
  format: 'number' | 'currency'
  precision: number
}

export type ChartWidget = BaseWidget & {
  type: 'bar' | 'line' | 'area' | 'scatter'
  xKey: OrderFieldKey
  yKey: OrderFieldKey
  color?: string
  showLabels?: boolean
}

export type PieWidget = BaseWidget & {
  type: 'pie'
  key: OrderFieldKey
  showLegend?: boolean
}

export type TableWidget = BaseWidget & {
  type: 'table'
  columns: OrderFieldKey[]
  sort?: { key: OrderFieldKey; dir: 'asc' | 'desc' } | null
  pageSize?: 5 | 10 | 15
}

export type AnyWidget = KpiWidget | ChartWidget | PieWidget | TableWidget

export type DashboardConfig = {
  datePreset: DateRangePreset
  widgets: AnyWidget[]
}

