export type Country = 'United States' | 'Canada' | 'Australia' | 'Singapore' | 'Hong Kong'

export type Product =
  | 'Fiber Internet 300 Mbps'
  | '5GUnlimited Mobile Plan'
  | 'Fiber Internet 1 Gbps'
  | 'Business Internet 500 Mbps'
  | 'VoIP Corporate Package'

export type OrderStatus = 'Pending' | 'In progress' | 'Completed'

export type CreatedBy =
  | 'Mr. Michael Harris'
  | 'Mr. Ryan Cooper'
  | 'Ms. Olivia Carter'
  | 'Mr. Lucas Martin'

export type CustomerOrder = {
  id: string
  orderId: string
  customerId: string
  createdAt: string // ISO

  firstName: string
  lastName: string
  emailId: string
  phoneNumber: string
  streetAddress: string
  city: string
  stateOrProvince: string
  postalCode: string
  country: Country

  product: Product
  quantity: number
  unitPrice: number
  status: OrderStatus
  createdBy: CreatedBy
}

export type OrderFieldKey =
  | 'customerId'
  | 'customerName'
  | 'emailId'
  | 'phoneNumber'
  | 'address'
  | 'orderId'
  | 'orderDate'
  | 'product'
  | 'quantity'
  | 'unitPrice'
  | 'totalAmount'
  | 'status'
  | 'createdBy'

export function totalAmount(o: Pick<CustomerOrder, 'quantity' | 'unitPrice'>) {
  return Number((o.quantity * o.unitPrice).toFixed(2))
}

export function customerName(o: Pick<CustomerOrder, 'firstName' | 'lastName'>) {
  return `${o.firstName} ${o.lastName}`.trim()
}

export function address(o: Pick<CustomerOrder, 'streetAddress' | 'city' | 'stateOrProvince' | 'postalCode' | 'country'>) {
  return `${o.streetAddress}, ${o.city}, ${o.stateOrProvince} ${o.postalCode}, ${o.country}`
}

