import { ArrowRight, Package, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'
import { selectAuth, selectUserOrders } from '../store/selectors'
import { formatCurrency, formatDateTime } from '../utils/formatters'

export function OrdersPage() {
  const { user } = useAppSelector(selectAuth)
  const orders = useAppSelector(selectUserOrders)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-stone-900">Order History</h1>
          <p className="mt-1 text-sm text-stone-600">
            Signed in as <span className="font-medium">{user?.email}</span> •
            Persisted orders across refreshes
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
            <Package className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-stone-900">
            No orders placed yet
          </h2>
          <p className="mt-1.5 text-sm text-stone-500">
            Complete a checkout flow to see your confirmed order receipts here.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-stone-900">
                      {order.id}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">
                    Placed {formatDateTime(order.createdAt)} • Ship to{' '}
                    {order.shipping.city}, {order.shipping.country}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs text-stone-500">Final Total</div>
                  <div className="text-lg font-bold text-stone-900">
                    {formatCurrency(order.total)}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  {order.items.slice(0, 4).map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center gap-2 rounded-xl border border-stone-100 bg-stone-50 px-2.5 py-1.5"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-8 w-8 object-contain"
                      />
                      <span className="max-w-36 truncate text-xs font-medium text-stone-700">
                        {item.quantity}× {item.title}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <span className="text-xs text-stone-500">
                      +{order.items.length - 4} more
                    </span>
                  )}
                </div>

                <Link
                  to={`/order-confirmation/${order.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900 hover:text-orange-700"
                >
                  View Receipt
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
