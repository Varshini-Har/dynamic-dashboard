import { useEffect, useState } from 'react'
import type { CustomerOrder } from './types'
import { ordersStore } from './ordersStore'

export function useOrders() {
  const [orders, setOrders] = useState<CustomerOrder[]>(() => ordersStore.list())

  useEffect(() => {
    const onChange = () => setOrders(ordersStore.list())
    window.addEventListener('halleyx.orders.changed', onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener('halleyx.orders.changed', onChange)
      window.removeEventListener('storage', onChange)
    }
  }, [])

  return orders
}

