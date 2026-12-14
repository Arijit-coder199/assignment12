import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectCartItems, selectCartTotals } from '../store/selectors'
import {
  removeFromCart,
  setCartDrawerOpen,
  updateQuantity,
} from '../store/slices/cartSlice'
import { formatCurrency } from '../utils/formatters'

export function CartDrawer() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector((state) => state.cart.isDrawerOpen)
  const items = useAppSelector(selectCartItems)
  const totals = useAppSelector(selectCartTotals)

  if (!isOpen) return null

  const closeDrawer = () => dispatch(setCartDrawerOpen(false))

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
    >
      <div className="fixed inset-0" onClick={closeDrawer} />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-stone-800" />
            <h2 className="text-base font-semibold text-stone-900">
              Your Bag ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-stone-900">
              Your bag is empty
            </h3>
            <p className="mt-1 text-sm text-stone-500">
              Add items from the catalog and your cart will persist across
              refreshes.
            </p>
            <Link
              to="/"
              onClick={closeDrawer}
              className="mt-5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-700"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-stone-100 overflow-y-auto px-6 py-2">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-4 py-4">
                  <Link
                    to={`/products/${item.productId}`}
                    onClick={closeDrawer}
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-stone-100 bg-stone-50 p-2"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="max-h-16 w-auto object-contain"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${item.productId}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-sm font-medium text-stone-900 hover:text-orange-700"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => dispatch(removeFromCart(item.productId))}
                        aria-label={`Remove ${item.title}`}
                        className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-50">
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
                          className="px-2 py-1 text-stone-600 hover:text-stone-900"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold text-stone-900">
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
                          className="px-2 py-1 text-stone-600 hover:text-stone-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-stone-900">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-200 bg-stone-50/70 px-6 py-5">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({totals.appliedPromo?.code})</span>
                    <span>-{formatCurrency(totals.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Estimated Tax (8%)</span>
                  <span>{formatCurrency(totals.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-stone-900">
                  <span>Final Total</span>
                  <span>{formatCurrency(totals.total)}</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
                >
                  View Full Cart
                </Link>
                <Link
                  to="/checkout"
                  onClick={closeDrawer}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
