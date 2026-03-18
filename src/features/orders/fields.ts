import type { CustomerOrder, OrderFieldKey } from './types'
import { address, customerName, totalAmount } from './types'

export const ORDER_FIELDS: { key: OrderFieldKey; label: string; numeric: boolean }[] = [
  { key: 'customerId', label: 'Customer ID', numeric: false },
  { key: 'customerName', label: 'Customer name', numeric: false },
  { key: 'emailId', label: 'Email id', numeric: false },
  { key: 'phoneNumber', label: 'Phone number', numeric: false },
  { key: 'address', label: 'Address', numeric: false },
  { key: 'orderId', label: 'Order ID', numeric: false },
  { key: 'orderDate', label: 'Order date', numeric: false },
  { key: 'product', label: 'Product', numeric: false },
  { key: 'quantity', label: 'Quantity', numeric: true },
  { key: 'unitPrice', label: 'Unit price', numeric: true },
  { key: 'totalAmount', label: 'Total amount', numeric: true },
  { key: 'status', label: 'Status', numeric: false },
  { key: 'createdBy', label: 'Created by', numeric: false },
]

export function isNumericField(key: OrderFieldKey) {
  return ORDER_FIELDS.find((f) => f.key === key)?.numeric ?? false
}

export function fieldLabel(key: OrderFieldKey) {
  return ORDER_FIELDS.find((f) => f.key === key)?.label ?? key
}

export function getFieldValue(order: CustomerOrder, key: OrderFieldKey): string | number | Date {
  switch (key) {
    case 'customerId':
      return order.customerId
    case 'customerName':
      return customerName(order)
    case 'emailId':
      return order.emailId
    case 'phoneNumber':
      return order.phoneNumber
    case 'address':
      return address(order)
    case 'orderId':
      return order.orderId
    case 'orderDate':
      return new Date(order.createdAt)
    case 'product':
      return order.product
    case 'quantity':
      return order.quantity
    case 'unitPrice':
      return order.unitPrice
    case 'totalAmount':
      return totalAmount(order)
    case 'status':
      return order.status
    case 'createdBy':
      return order.createdBy
  }
}

