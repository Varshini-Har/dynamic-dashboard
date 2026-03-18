import type { CustomerOrder } from '../../orders/types'
import type { AnyWidget } from '../types'
import { KpiWidgetView } from './views/KpiWidgetView'
import { ChartWidgetView } from './views/ChartWidgetView'
import { PieWidgetView } from './views/PieWidgetView'
import { TableWidgetView } from './views/TableWidgetView'

export function WidgetRenderer({ widget, orders }: { widget: AnyWidget; orders: CustomerOrder[] }) {
  switch (widget.type) {
    case 'kpi':
      return <KpiWidgetView widget={widget} orders={orders} />
    case 'bar':
    case 'line':
    case 'area':
    case 'scatter':
      return <ChartWidgetView widget={widget} orders={orders} />
    case 'pie':
      return <PieWidgetView widget={widget} orders={orders} />
    case 'table':
      return <TableWidgetView widget={widget} orders={orders} />
  }
}

