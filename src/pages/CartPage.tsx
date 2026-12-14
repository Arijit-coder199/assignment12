import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PriceSummaryCard } from '../components/PriceSummaryCard'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectAuth, selectCartItems } from '../store/selectors'
import {
  clearCart,
  removeFromCart,
  updateQuantity,
} from '../store/slices/cartSlice'
import { formatCategoryLabel, formatCurrency } from '../utils/formatters'

export function CartPage() {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectCartItems)
  const { isAuthenticated } = useAppSelector(selectAuth)

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-serif text-3xl text-stone-900">
          Your shopping cart is empty
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Looks like you haven&apos;t added anything yet. Browse the catalog to
          start building your order.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-stone-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-stone-500">
            Cart items and applied promo codes persist automatically across
            browser refreshes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <article
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.productId}`}
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-stone-50 p-3"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="max-h-20 w-auto object-contain"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium text-stone-500">
                      {formatCategoryLabel(item.category)}
                    </span>
                    <Link
                      to={`/products/${item.productId}`}
                      className="mt-0.5 block text-base font-semibold text-stone-900 hover:text-orange-700"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs text-stone-500">
                      Unit price: {formatCurrency(item.price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.productId))}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            productId: item.productId,
                            quantity: item.quantity - 1,
                          }),
                        )
                      }
                      aria-label={`Decrease quantity for ${item.title}`}
                      className="px-3 py-1.5 text-stone-600 hover:text-stone-900"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            productId: item.productId,
                            quantity: item.quantity + 1,
                          }),
                        )
                      }
                      aria-label={`Increase quantity for ${item.title}`}
                      className="px-3 py-1.5 text-stone-600 hover:text-stone-900"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="text-base font-bold text-stone-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="lg:col-span-4">
          <PriceSummaryCard
            actionSlot={
              <div className="space-y-3">
                <Link
                  to="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!isAuthenticated && (
                  <p className="flex items-center justify-center gap-1.5 text-xs text-stone-500">
                    <Lock className="h-3.5 w-3.5" />
                    Checkout is protected; you&apos;ll sign in next.
                  </p>
                )}
              </div>
            }
          />
        </div>
      </div>
    </div>
  )
}
