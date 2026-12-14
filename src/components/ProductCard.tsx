import { Check, Plus, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectCartItems } from '../store/selectors'
import { addToCart } from '../store/slices/cartSlice'
import type { Product, ViewMode } from '../types/ecommerce'
import { formatCategoryLabel, formatCurrency } from '../utils/formatters'

interface ProductCardProps {
  product: Product
  viewMode: ViewMode
}

export function ProductCard({ product, viewMode }: ProductCardProps) {
  const dispatch = useAppDispatch()
  const cartItems = useAppSelector(selectCartItems)
  const [justAdded, setJustAdded] = useState(false)

  const inCartQuantity =
    cartItems.find((item) => item.productId === product.id)?.quantity ?? 0

  const handleAddToCart = () => {
    dispatch(addToCart({ product, quantity: 1 }))
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1100)
  }

  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 transition-all hover:border-stone-300 hover:shadow-sm sm:flex-row sm:items-center">
        <Link
          to={`/products/${product.id}`}
          className="flex h-40 w-full shrink-0 items-center justify-center rounded-xl bg-stone-50 p-4 sm:w-44"
        >
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="max-h-32 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600">
                {formatCategoryLabel(product.category)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating.rate.toFixed(1)}
                <span className="text-stone-400">({product.rating.count})</span>
              </span>
            </div>

            <Link
              to={`/products/${product.id}`}
              className="text-base font-semibold text-stone-900 transition-colors hover:text-orange-700"
            >
              {product.title}
            </Link>
            <p className="mt-1.5 line-clamp-2 text-sm text-stone-500">
              {product.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-lg font-bold text-stone-900">
              {formatCurrency(product.price)}
            </span>

            <div className="flex items-center gap-2.5">
              {inCartQuantity > 0 && (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                  {inCartQuantity} in cart
                </span>
              )}
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all hover:border-stone-300 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative flex aspect-[4/3] items-center justify-center bg-stone-50/80 p-6"
      >
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="max-h-44 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full border border-stone-200/80 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-stone-700 backdrop-blur-sm">
          {formatCategoryLabel(product.category)}
        </span>
        {inCartQuantity > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-stone-900 px-2 py-0.5 text-[11px] font-semibold text-white">
            {inCartQuantity} in bag
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="mb-1.5 flex items-center gap-1 text-xs font-medium text-stone-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.rate.toFixed(1)}</span>
            <span className="text-stone-400">({product.rating.count} reviews)</span>
          </div>

          <Link
            to={`/products/${product.id}`}
            className="line-clamp-2 text-sm font-semibold leading-snug text-stone-900 transition-colors hover:text-orange-700"
          >
            {product.title}
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3.5">
          <span className="text-lg font-bold tracking-tight text-stone-900">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={`Add ${product.title} to cart`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-700 active:scale-[0.98]"
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
