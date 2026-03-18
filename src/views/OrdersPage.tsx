import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { OrderFormModal } from '../features/orders/OrderFormModal'
import { ordersStore } from '../features/orders/ordersStore'
import type { CustomerOrder } from '../features/orders/types'
import { address, customerName, totalAmount } from '../features/orders/types'
import { useOrders } from '../features/orders/useOrders'

export function OrdersPage() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CustomerOrder | null>(null)
  const orders = useOrders()

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="row">
        <div>
          <h1 className="h1">{t('orders.title')}</h1>
          <div className="muted">Create, edit, and delete customer orders.</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn"
            onClick={() => {
              ordersStore.seed(12)
            }}
          >
            Seed demo orders
          </button>
          <button
            className="btn"
            onClick={() => {
              const ok = confirm('Clear all orders?')
              if (!ok) return
              ordersStore.clear()
            }}
          >
            Clear
          </button>
          <button
            className="btn btn--primary"
            onClick={() => {
              setEditing(null)
              setOpen(true)
            }}
          >
            {t('orders.createOrder')}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        {orders.length === 0 ? (
          <div className="muted" style={{ padding: 12 }}>
            {t('orders.noData')}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Order ID</th>
                  <th>Order date</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit price</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Created by</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <div style={{ fontWeight: 650 }}>{customerName(o)}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {o.customerId}
                      </div>
                    </td>
                    <td>{o.emailId}</td>
                    <td>{o.phoneNumber}</td>
                    <td style={{ maxWidth: 260 }}>{address(o)}</td>
                    <td>{o.orderId}</td>
                    <td>{new Date(o.createdAt).toLocaleString()}</td>
                    <td>{o.product}</td>
                    <td>{o.quantity}</td>
                    <td>${o.unitPrice.toFixed(2)}</td>
                    <td>${totalAmount(o).toFixed(2)}</td>
                    <td>{o.status}</td>
                    <td>{o.createdBy}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button
                        className="btn"
                        onClick={() => {
                          setEditing(o)
                          setOpen(true)
                        }}
                      >
                        {t('common.edit')}
                      </button>{' '}
                      <button
                        className="btn"
                        onClick={() => {
                          const ok = confirm('Delete this order?')
                          if (!ok) return
                          ordersStore.remove(o.id)
                        }}
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <OrderFormModal
        open={open}
        initial={editing}
        onClose={() => setOpen(false)}
        onSubmit={(vals) => {
          ordersStore.upsert(vals)
          setOpen(false)
        }}
      />
    </div>
  )
}

