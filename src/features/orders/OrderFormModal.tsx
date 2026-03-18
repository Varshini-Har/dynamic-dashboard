import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import type { Country, CreatedBy, CustomerOrder, OrderStatus, Product } from './types'
import { totalAmount } from './types'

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

const schema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  emailId: z.string().min(1),
  phoneNumber: z.string().min(1),
  streetAddress: z.string().min(1),
  city: z.string().min(1),
  stateOrProvince: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.enum(COUNTRIES),
  product: z.enum(PRODUCTS),
  quantity: z.coerce.number().min(1),
  unitPrice: z.coerce.number().min(0),
  status: z.enum(STATUSES),
  createdBy: z.enum(CREATED_BY),
})

type FormValues = z.infer<typeof schema>

export function OrderFormModal({
  open,
  initial,
  onClose,
  onSubmit,
}: {
  open: boolean
  initial?: CustomerOrder | null
  onClose: () => void
  onSubmit: (values: FormValues & Partial<Pick<CustomerOrder, 'id'>>) => void
}) {
  const { t } = useTranslation()

  const defaults = useMemo<FormValues>(
    () => ({
      firstName: initial?.firstName ?? '',
      lastName: initial?.lastName ?? '',
      emailId: initial?.emailId ?? '',
      phoneNumber: initial?.phoneNumber ?? '',
      streetAddress: initial?.streetAddress ?? '',
      city: initial?.city ?? '',
      stateOrProvince: initial?.stateOrProvince ?? '',
      postalCode: initial?.postalCode ?? '',
      country: initial?.country ?? 'United States',
      product: initial?.product ?? 'Fiber Internet 300 Mbps',
      quantity: initial?.quantity ?? 1,
      unitPrice: initial?.unitPrice ?? 0,
      status: initial?.status ?? 'Pending',
      createdBy: initial?.createdBy ?? 'Mr. Michael Harris',
    }),
    [initial],
  )

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: defaults,
  })

  useEffect(() => {
    reset(defaults)
  }, [defaults, reset])

  const qty = watch('quantity')
  const unit = watch('unitPrice')

  if (!open) return null

  const required = t('validation.required')

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__panel card">
        <div className="row" style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
          <div className="h1" style={{ margin: 0 }}>
            {initial ? 'Edit Order' : 'Create Order'}
          </div>
          <button className="btn btn--ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
        </div>

        <form
          style={{ padding: 16 }}
          onSubmit={handleSubmit((vals: FormValues) => onSubmit(initial?.id ? { ...vals, id: initial.id } : vals))}
        >
          <div className="grid-2">
            <div className="field">
              <label className="label">First name</label>
              <input className="input" {...register('firstName')} />
              {errors.firstName ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Last name</label>
              <input className="input" {...register('lastName')} />
              {errors.lastName ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Email id</label>
              <input className="input" {...register('emailId')} />
              {errors.emailId ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Phone number</label>
              <input className="input" {...register('phoneNumber')} />
              {errors.phoneNumber ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label className="label">Street Address</label>
              <input className="input" {...register('streetAddress')} />
              {errors.streetAddress ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">City</label>
              <input className="input" {...register('city')} />
              {errors.city ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">State / Province</label>
              <input className="input" {...register('stateOrProvince')} />
              {errors.stateOrProvince ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Postal code</label>
              <input className="input" {...register('postalCode')} />
              {errors.postalCode ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Country</label>
              <select className="select" {...register('country')}>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.country ? <div className="field__error">{required}</div> : null}
            </div>
          </div>

          <div className="grid-2" style={{ marginTop: 8 }}>
            <div className="field">
              <label className="label">Choose product</label>
              <select className="select" {...register('product')}>
                {PRODUCTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {errors.product ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Status</label>
              <select className="select" {...register('status')}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.status ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Quantity</label>
              <input className="input" type="number" min={1} step={1} {...register('quantity')} />
              {errors.quantity ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Unit price ($)</label>
              <input className="input" type="number" min={0} step={0.01} {...register('unitPrice')} />
              {errors.unitPrice ? <div className="field__error">{required}</div> : null}
            </div>
            <div className="field">
              <label className="label">Total amount</label>
              <input className="input" value={totalAmount({ quantity: qty ?? 0, unitPrice: unit ?? 0 })} readOnly />
            </div>
            <div className="field">
              <label className="label">Created by</label>
              <select className="select" {...register('createdBy')}>
                {CREATED_BY.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.createdBy ? <div className="field__error">{required}</div> : null}
            </div>
          </div>

          <div className="row" style={{ marginTop: 16 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              {initial ? `Order ID: ${initial.orderId}` : null}
            </div>
            <button className="btn btn--primary" type="submit" disabled={isSubmitting}>
              {t('common.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

