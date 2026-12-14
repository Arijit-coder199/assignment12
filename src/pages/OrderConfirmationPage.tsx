import { ArrowRight, CheckCircle2, MapPin, Package } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'
import { selectOrderById } from '../store/selectors'
import { formatCurrency, formatDateTime } from '../utils/formatters'

export function OrderConfirmationPage() {
  const { orderId } = useParams()
  const order = useAppSelector((state) =>
    orderId ? selectOrderById(state, orderId) : undefined,
  )

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-stone-900">Order not found</h1>
        <p className="mt-2 text-sm text-stone-600">
          We couldn&apos;t locate receipt <span className="font-mono">{orderId}</span>.
        </p>
        <Link
          to="/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          View Order History
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-xs">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="mt-4 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-800">
            {order.status} • {order.id}
          </span>
          <h1 className="mt-3 font-serif text-3xl text-stone-900">
            Thank you for your order!
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Placed on {formatDateTime(order.createdAt)}. Your cart has been
            cleared automatically via{' '}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs">
              extraReducers
            </code>
            .
          </p>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl bg-stone-50 p-5 text-sm sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-400 uppercase">
              <MapPin className="h-3.5 w-3.5" />
              Shipping Destination
            </div>
            <p className="mt-1.5 font-medium text-stone-900">
              {order.shipping.fullName}
            </p>
            <p className="text-stone-600">{order.shipping.address}</p>
            <p className="text-stone-600">
              {order.shipping.city}, {order.shipping.postalCode}
            </p>
            <p className="text-stone-600">{order.shipping.country}</p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-400 uppercase">
              <Package className="h-3.5 w-3.5" />
              Payment & Receipt
            </div>
            <p className="mt-1.5 font-medium text-stone-900 uppercase">
              Method: {order.paymentMethod}
            </p>
            <p className="text-stone-600">Email: {order.shipping.email}</p>
            {order.promoCode && (
              <p className="text-emerald-700">Promo: {order.promoCode}</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-semibold text-stone-900">
            Items Ordered ({order.items.length})
          </h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-11 w-11 rounded-lg bg-stone-50 object-contain p-1"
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
        </div>

        <dl className="mt-6 space-y-2 border-t border-stone-200 pt-4 text-sm">
          <div className="flex justify-between text-stone-600">
            <dt>Subtotal</dt>
            <dd>{formatCurrency(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Discount ({order.promoCode})</dt>
              <dd>-{formatCurrency(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-stone-600">
            <dt>Tax (8%)</dt>
            <dd>{formatCurrency(order.tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-2.5 text-base font-bold text-stone-900">
            <dt>Total Paid</dt>
            <dd>{formatCurrency(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
          >
            View Order History
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
