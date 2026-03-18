import type { CustomerOrder } from '../orders/types'
import type { DashboardConfig } from './types'
import { createWidget } from './widgetFactory'

export function generateDashboardFromOrders(
  orders: CustomerOrder[],
  opts?: { datePreset?: DashboardConfig['datePreset'] },
): DashboardConfig {
  const cfg: DashboardConfig = {
    datePreset: opts?.datePreset ?? 'all',
    widgets: [],
  }

  // KPI: total revenue (sum totalAmount)
  const kpi1 = createWidget('kpi')
  kpi1.title = 'Total revenue'
  kpi1.metric = 'totalAmount'
  kpi1.aggregation = 'sum'
  kpi1.format = 'currency'
  kpi1.precision = 2
  kpi1.x = 0
  kpi1.y = 0

  // KPI: total orders (count)
  const kpi2 = createWidget('kpi')
  kpi2.title = 'Total orders'
  kpi2.metric = 'orderId'
  kpi2.aggregation = 'count'
  kpi2.format = 'number'
  kpi2.precision = 0
  kpi2.x = 2
  kpi2.y = 0

  // KPI: avg unit price (avg unitPrice)
  const kpi3 = createWidget('kpi')
  kpi3.title = 'Avg unit price'
  kpi3.metric = 'unitPrice'
  kpi3.aggregation = 'avg'
  kpi3.format = 'currency'
  kpi3.precision = 2
  kpi3.x = 4
  kpi3.y = 0

  // Pie: status distribution
  const pie = createWidget('pie')
  pie.title = 'Orders by status'
  pie.key = 'status'
  pie.showLegend = true
  pie.x = 0
  pie.y = 2

  // Bar: total amount by product
  const bar = createWidget('bar')
  bar.title = 'Revenue by product'
  bar.xKey = 'product'
  bar.yKey = 'totalAmount'
  bar.x = 4
  bar.y = 2

  // Table: recent orders
  const table = createWidget('table')
  table.title = 'Recent orders'
  table.columns = ['customerName', 'product', 'quantity', 'unitPrice', 'totalAmount', 'status', 'createdBy', 'orderDate']
  table.sort = { key: 'orderDate', dir: 'desc' }
  table.pageSize = 10
  table.x = 0
  table.y = 7
  table.w = 12
  table.h = 6

  cfg.widgets = [kpi1, kpi2, kpi3, pie, bar, table]

  // If there is no data, keep the same widgets (they'll show 0 / empty),
  // but callers can choose to block generation if desired.
  void orders
  return cfg
}

