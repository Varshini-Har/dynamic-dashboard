import { storage } from '../../storage/storage'
import type { CustomerOrder } from './types'
import type { Country, CreatedBy, OrderStatus, Product } from './types'

const STORAGE_KEY = 'halleyx.orders'
const EVENT_NAME = 'halleyx.orders.changed'

function uuid() {
  if ('randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`
}

function nextId(prefix: string) {
  return `${prefix}-${Math.floor(Date.now() / 1000)}-${Math.floor(Math.random() * 1000)}`
}

const COUNTRIES: Country[] = ['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong']
const PRODUCTS: Product[] = [
  'Fiber Internet 300 Mbps',
  '5GUnlimited Mobile Plan',
  'Fiber Internet 1 Gbps',
  'Business Internet 500 Mbps',
  'VoIP Corporate Package',
]
const STATUSES: OrderStatus[] = ['Pending', 'In progress', 'Completed']
const CREATED_BY: CreatedBy[] = ['Mr. Michael Harris', 'Mr. Ryan Cooper', 'Ms. Olivia Carter', 'Mr. Lucas Martin']

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export const ordersStore = {
  list(): CustomerOrder[] {
    return storage.get<CustomerOrder[]>(STORAGE_KEY) ?? []
  },
  upsert(order: Omit<CustomerOrder, 'id' | 'orderId' | 'customerId' | 'createdAt'> & Partial<Pick<CustomerOrder, 'id' | 'orderId' | 'customerId' | 'createdAt'>>): CustomerOrder {
    const all = ordersStore.list()
    const nowIso = new Date().toISOString()
    const id = order.id ?? uuid()
    const existingIndex = all.findIndex((o) => o.id === id)

    const normalized: CustomerOrder = {
      id,
      orderId: order.orderId ?? nextId('ORD'),
      customerId: order.customerId ?? nextId('CUST'),
      createdAt: order.createdAt ?? nowIso,
      firstName: order.firstName,
      lastName: order.lastName,
      emailId: order.emailId,
      phoneNumber: order.phoneNumber,
      streetAddress: order.streetAddress,
      city: order.city,
      stateOrProvince: order.stateOrProvince,
      postalCode: order.postalCode,
      country: order.country,
      product: order.product,
      quantity: order.quantity,
      unitPrice: order.unitPrice,
      status: order.status,
      createdBy: order.createdBy,
    }

    if (existingIndex >= 0) all[existingIndex] = normalized
    else all.unshift(normalized)
    storage.set(STORAGE_KEY, all)
    window.dispatchEvent(new Event(EVENT_NAME))
    return normalized
  },
  remove(id: string) {
    storage.set(
      STORAGE_KEY,
      ordersStore.list().filter((o) => o.id !== id),
    )
    window.dispatchEvent(new Event(EVENT_NAME))
  },
  clear() {
    storage.remove(STORAGE_KEY)
    window.dispatchEvent(new Event(EVENT_NAME))
  },
  seed(count = 12) {
    const all = ordersStore.list()
    for (let i = 0; i < count; i++) {
      const quantity = 1 + Math.floor(Math.random() * 5)
      const unitPrice = Number((20 + Math.random() * 300).toFixed(2))
      const daysAgo = Math.floor(Math.random() * 120)
      const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString()
      all.unshift({
        id: uuid(),
        orderId: nextId('ORD'),
        customerId: nextId('CUST'),
        createdAt,
        firstName: pick(['Ava', 'Noah', 'Mia', 'Liam', 'Sophia', 'Ethan', 'Olivia', 'Arjun', 'Priya']),
        lastName: pick(['Smith', 'Johnson', 'Lee', 'Brown', 'Garcia', 'Wilson', 'Martinez', 'Kumar']),
        emailId: `user${Math.floor(Math.random() * 1000)}@example.com`,
        phoneNumber: `+1-${Math.floor(200 + Math.random() * 700)}-${Math.floor(200 + Math.random() * 700)}-${Math.floor(1000 + Math.random() * 9000)}`,
        streetAddress: `${Math.floor(10 + Math.random() * 990)} Main St`,
        city: pick(['Austin', 'Toronto', 'Sydney', 'Singapore', 'Hong Kong']),
        stateOrProvince: pick(['TX', 'ON', 'NSW', 'SG', 'HK']),
        postalCode: `${Math.floor(10000 + Math.random() * 90000)}`,
        country: pick(COUNTRIES),
        product: pick(PRODUCTS),
        quantity,
        unitPrice,
        status: pick(STATUSES),
        createdBy: pick(CREATED_BY),
      })
    }
    storage.set(STORAGE_KEY, all)
    window.dispatchEvent(new Event(EVENT_NAME))
  },
}

