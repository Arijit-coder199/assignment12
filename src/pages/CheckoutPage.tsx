import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  Loader2,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PriceSummaryCard } from '../components/PriceSummaryCard'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  selectAuth,
  selectCartItems,
  selectCartTotals,
} from '../store/selectors'
import { placeOrder, resetCheckoutStatus } from '../store/slices/ordersSlice'
import type { PaymentMethod, ShippingDetails } from '../types/ecommerce'
import { formatCurrency } from '../utils/formatters'

export function CheckoutPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector(selectAuth)
  const items = useAppSelector(selectCartItems)
  const totals = useAppSelector(selectCartTotals)
  const orderStatus = useAppSelector((state) => state.orders.status)
  const orderError = useAppSelector((state) => state.orders.error)

  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: user?.name ?? '',
    email: user?.email ?? '',
    address: '221B Academic Drive',
    city: 'Bengaluru',
    postalCode: '560001',
    country: 'India',
  })
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card')
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      dispatch(resetCheckoutStatus())
    }
  }, [dispatch])

  if (items.length === 0 && orderStatus !== 'succeeded') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-stone-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Add at least one item to your cart before checking out.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Catalog
        </Link>
      </div>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    if (
      !shipping.fullName.trim() ||
      !shipping.email.trim() ||
      !shipping.address.trim() ||
      !shipping.city.trim() ||
      !shipping.postalCode.trim()
    ) {
      setValidationError('Please complete all required shipping fields.')
      return
    }

    const result = await dispatch(
      placeOrder({
        userId: user?.id ?? 'guest',
        items,
        shipping,
        paymentMethod,
        subtotal: totals.subtotal,
        discount: totals.discount,
        promoCode: totals.promoValidForSubtotal
          ? totals.appliedPromo?.code ?? null
          : null,
        tax: totals.tax,
        total: totals.total,
        simulateFailure,
      }),
    )

    if (placeOrder.fulfilled.match(result)) {
      navigate(`/order-confirmation/${result.payload.id}`, { replace: true })
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
        <h1 className="mt-2 font-serif text-3xl text-stone-900">Checkout</h1>
        <p className="mt-1 text-sm text-stone-500">
          Protected checkout flow powered by{' '}
          <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs">
            orders/placeOrder
          </code>{' '}
          async thunk.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {(validationError || orderError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{validationError ?? orderError}</span>
            </div>
          )}

          {/* Shipping Details */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">
              1. Shipping Information
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ship-name"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Full Name
                </label>
                <input
                  id="ship-name"
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) =>
                    setShipping({ ...shipping, fullName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ship-email"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Email for Receipt
                </label>
                <input
                  id="ship-email"
                  type="email"
                  required
                  value={shipping.email}
                  onChange={(e) =>
                    setShipping({ ...shipping, email: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ship-address"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Street Address
                </label>
                <input
                  id="ship-address"
                  type="text"
                  required
                  value={shipping.address}
                  onChange={(e) =>
                    setShipping({ ...shipping, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ship-city"
                  className="block text-xs font-semibold text-stone-700"
                >
                  City
                </label>
                <input
                  id="ship-city"
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) =>
                    setShipping({ ...shipping, city: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ship-postal"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Postal Code
                  </label>
                  <input
                    id="ship-postal"
                    type="text"
                    required
                    value={shipping.postalCode}
                    onChange={(e) =>
                      setShipping({ ...shipping, postalCode: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ship-country"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Country
                  </label>
                  <input
                    id="ship-country"
                    type="text"
                    required
                    value={shipping.country}
                    onChange={(e) =>
                      setShipping({ ...shipping, country: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">
              2. Payment Method
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'card' as const,
                  label: 'Credit / Debit Card',
                  sub: 'Visa, Mastercard',
                  icon: CreditCard,
                },
                {
                  id: 'upi' as const,
                  label: 'UPI / Wallet',
                  sub: 'Instant verification',
                  icon: Smartphone,
                },
                {
                  id: 'cod' as const,
                  label: 'Cash on Delivery',
                  sub: 'Pay upon arrival',
                  icon: Truck,
                },
              ].map((method) => {
                const Icon = method.icon
                const active = paymentMethod === method.id
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                      active
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-200 bg-stone-50 text-stone-800 hover:border-stone-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="mt-2.5 text-sm font-semibold">
                      {method.label}
                    </span>
                    <span
                      className={`mt-0.5 text-xs ${
                        active ? 'text-stone-300' : 'text-stone-500'
                      }`}
                    >
                      {method.sub}
                    </span>
                  </button>
                )
              })}
            </div>

            <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-700">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="rounded accent-red-600"
              />
              <span>
                Simulate payment failure (demonstrates{' '}
                <code className="font-mono">placeOrder.rejected</code> async
                error state)
              </span>
            </label>
          </section>

          {/* Items review */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">
              3. Review Items ({totals.itemCount})
            </h2>
            <ul className="mt-4 divide-y divide-stone-100">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-12 w-12 rounded-lg border border-stone-100 bg-stone-50 object-contain p-1"
                    />
                    <div>
                      <div className="font-medium text-stone-900">
                        {item.title}
                      </div>
                      <div className="text-xs text-stone-500">
                        Qty {item.quantity} × {formatCurrency(item.price)}
                      </div>
                    </div>
                  </div>
                  <span className="font-semibold text-stone-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24">
            <PriceSummaryCard
              allowPromoEdit={false}
              actionSlot={
                <button
                  type="submit"
                  disabled={orderStatus === 'loading'}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-60"
                >
                  {orderStatus === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing Order...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Place Order • {formatCurrency(totals.total)}
                    </>
                  )}
                </button>
              }
            />
          </div>
        </div>
      </form>
    </div>
  )
}
