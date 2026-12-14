import {
  AlertCircle,
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { MAX_CART_QUANTITY } from '../constants/storeConfig'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  selectProductById,
  selectProductsStatus,
  selectRelatedProducts,
} from '../store/selectors'
import { addToCart } from '../store/slices/cartSlice'
import {
  fetchProductById,
  fetchProducts,
} from '../store/slices/productsSlice'
import { formatCategoryLabel, formatCurrency } from '../utils/formatters'

export function ProductDetailPage() {
  const { id } = useParams()
  const productId = Number(id)
  return <ProductDetailContent key={id ?? 'invalid'} productId={productId} />
}

function ProductDetailContent({ productId }: { productId: number }) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const product = useAppSelector((state) =>
    Number.isFinite(productId) ? selectProductById(state, productId) : undefined,
  )
  const relatedProducts = useAppSelector((state) =>
    Number.isFinite(productId) ? selectRelatedProducts(state, productId) : [],
  )
  const productsStatus = useAppSelector(selectProductsStatus)
  const singleStatus = useAppSelector((state) => state.products.singleStatus)
  const singleError = useAppSelector((state) => state.products.singleError)

  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)

  useEffect(() => {
    if (!Number.isFinite(productId) || productId <= 0) return

    if (!product) {
      dispatch(fetchProductById({ id: productId }))
    }
    if (productsStatus === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, product, productId, productsStatus])

  if (!Number.isFinite(productId) || productId <= 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900">Invalid Product</h1>
        <p className="mt-2 text-sm text-stone-600">
          The requested product identifier is invalid.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>
    )
  }

  if (!product && singleStatus === 'loading') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid animate-pulse gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-3xl bg-stone-200" />
          <div className="space-y-4 py-6">
            <div className="h-5 w-32 rounded bg-stone-200" />
            <div className="h-10 w-full rounded bg-stone-200" />
            <div className="h-6 w-28 rounded bg-stone-200" />
            <div className="h-28 w-full rounded bg-stone-100" />
          </div>
        </div>
      </div>
    )
  }

  if (!product && singleStatus === 'failed') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-stone-900">
          Product not available
        </h1>
        <p className="mt-2 text-sm text-stone-600">{singleError}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              dispatch(fetchProductById({ id: productId, simulateFailure: false }))
            }
            className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
          <Link
            to="/"
            className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    )
  }

  if (!product) {
    return null
  }

  const handleAddToCart = () => {
    dispatch(addToCart({ product, quantity }))
    setAddedFeedback(true)
    window.setTimeout(() => setAddedFeedback(false), 1400)
  }

  const handleBuyNow = () => {
    dispatch(addToCart({ product, quantity }))
    navigate('/checkout')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>

      <div className="grid gap-10 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-stone-50 p-10">
          <img
            src={product.image}
            alt={product.title}
            className="max-h-96 w-auto object-contain"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                {formatCategoryLabel(product.category)}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-stone-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.rating.rate.toFixed(1)}
                <span className="text-stone-400">
                  ({product.rating.count} customer reviews)
                </span>
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl leading-tight text-stone-900 sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold tracking-tight text-stone-900">
                {formatCurrency(product.price)}
              </span>
              <span className="text-xs font-medium text-emerald-700">
                In stock • Free shipping
              </span>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-stone-600">
              {product.description}
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-stone-100 pt-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-stone-700">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 py-2 text-stone-700 hover:text-stone-900"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-semibold text-stone-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(MAX_CART_QUANTITY, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="px-3 py-2 text-stone-700 hover:text-stone-900"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-100"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-serif text-2xl text-stone-900">
            More in {formatCategoryLabel(product.category)}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} viewMode="grid" />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
