import {
  AlertCircle,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { ProductCard } from '../components/ProductCard'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  selectAvailableCategories,
  selectFilteredProducts,
  selectPreferences,
  selectProductPriceBounds,
  selectProductsError,
  selectProductsStatus,
  selectTotalProducts,
} from '../store/selectors'
import {
  resetFilters,
  setMaxPrice,
  setMinRating,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setViewMode,
  toggleSimulateApiError,
} from '../store/slices/preferencesSlice'
import {
  fetchProducts,
  loadFallbackCatalog,
} from '../store/slices/productsSlice'
import type { SortOption } from '../types/ecommerce'
import { formatCategoryLabel, formatCurrency } from '../utils/formatters'

export function CatalogPage() {
  const dispatch = useAppDispatch()
  const products = useAppSelector(selectFilteredProducts)
  const totalProducts = useAppSelector(selectTotalProducts)
  const status = useAppSelector(selectProductsStatus)
  const error = useAppSelector(selectProductsError)
  const isFallbackData = useAppSelector(
    (state) => state.products.isFallbackData,
  )
  const categories = useAppSelector(selectAvailableCategories)
  const priceBounds = useAppSelector(selectProductPriceBounds)
  const preferences = useAppSelector(selectPreferences)

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, status])

  const hasActiveFilters =
    preferences.selectedCategory !== 'all' ||
    preferences.searchQuery.trim() !== '' ||
    preferences.sortBy !== 'featured' ||
    preferences.minRating > 0 ||
    preferences.maxPrice !== null

  const activeMaxPrice = preferences.maxPrice ?? priceBounds.max

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Hero Strip */}
      <section className="mb-8 rounded-3xl border border-stone-200 bg-white px-6 py-7 shadow-xs sm:px-9">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-orange-600" />
              Powered by Fake Store REST API & Redux Toolkit
            </div>
            <h1 className="mt-3 font-serif text-3xl tracking-tight text-stone-900 sm:text-4xl">
              Curated everyday essentials, powered by predictable state.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Browse normalized product entities, filter and sort via memoized
              selectors, apply student promo codes, and persist your cart and
              preferences across refreshes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-stone-600">
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2">
              <div className="text-[11px] text-stone-400">Catalog Entities</div>
              <div className="font-mono font-semibold text-stone-900">
                {totalProducts} normalized
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2">
              <div className="text-[11px] text-stone-400">API Status</div>
              <div className="font-mono font-semibold text-stone-900">
                {status}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isFallbackData && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              Viewing offline demo catalog. Live Fake Store API can be retried
              anytime.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              dispatch(toggleSimulateApiError(false))
              dispatch(fetchProducts({ simulateFailure: false }))
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Live API
          </button>
        </div>
      )}

      {/* Search, Sort & Filter Toolbar */}
      <section
        aria-label="Catalog filters"
        className="mb-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={preferences.searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search products, electronics, apparel..."
              aria-label="Search products"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pr-9 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {preferences.searchQuery && (
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(''))}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-stone-400" />
              <label htmlFor="sort-select" className="sr-only">
                Sort products
              </label>
              <select
                id="sort-select"
                value={preferences.sortBy}
                onChange={(e) =>
                  dispatch(setSortBy(e.target.value as SortOption))
                }
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-800 focus:border-stone-900 focus:bg-white focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Rating: High to Low</option>
                <option value="title-asc">Name: A to Z</option>
              </select>
            </div>

            <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1">
              <button
                type="button"
                onClick={() => dispatch(setViewMode('grid'))}
                aria-label="Grid view"
                aria-pressed={preferences.viewMode === 'grid'}
                className={`rounded-lg p-1.5 transition-colors ${
                  preferences.viewMode === 'grid'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => dispatch(setViewMode('list'))}
                aria-label="List view"
                aria-pressed={preferences.viewMode === 'list'}
                className={`rounded-lg p-1.5 transition-colors ${
                  preferences.viewMode === 'list'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills & Price / Rating Filters */}
        <div className="flex flex-col gap-4 border-t border-stone-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => dispatch(setSelectedCategory('all'))}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                preferences.selectedCategory === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              All ({totalProducts})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => dispatch(setSelectedCategory(cat.name))}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  preferences.selectedCategory === cat.name
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {formatCategoryLabel(cat.name)} ({cat.count})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-medium text-stone-600">Rating:</span>
              {[0, 3, 4].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => dispatch(setMinRating(rating))}
                  className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                    preferences.minRating === rating
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {rating === 0 ? 'Any' : `${rating}★+`}
                </button>
              ))}
            </div>

            {totalProducts > 0 && (
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="max-price-range"
                  className="font-medium text-stone-600"
                >
                  Max:{' '}
                  <span className="font-mono text-stone-900">
                    {formatCurrency(activeMaxPrice)}
                  </span>
                </label>
                <input
                  id="max-price-range"
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  value={activeMaxPrice}
                  onChange={(e) => {
                    const value = Number(e.target.value)
                    dispatch(
                      setMaxPrice(value >= priceBounds.max ? null : value),
                    )
                  }}
                  className="h-1.5 w-28 cursor-pointer accent-stone-900"
                />
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => dispatch(resetFilters())}
                className="inline-flex items-center gap-1 font-medium text-orange-700 hover:text-orange-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Async Request States: Loading / Error / Empty / Success */}
      {status === 'loading' && (
        <div
          aria-busy="true"
          aria-label="Loading products"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white p-5"
            >
              <div className="aspect-[4/3] rounded-xl bg-stone-100" />
              <div className="mt-4 h-3 w-20 rounded bg-stone-100" />
              <div className="mt-2 h-4 w-full rounded bg-stone-200" />
              <div className="mt-1.5 h-4 w-2/3 rounded bg-stone-200" />
              <div className="mt-5 flex justify-between">
                <div className="h-6 w-16 rounded bg-stone-200" />
                <div className="h-8 w-20 rounded-xl bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {status === 'failed' && (
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-stone-900">
            Unable to load catalog
          </h2>
          <p className="mt-2 text-sm text-stone-600">{error}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                dispatch(toggleSimulateApiError(false))
                dispatch(fetchProducts({ simulateFailure: false }))
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              <RefreshCw className="h-4 w-4" />
              Retry API Request
            </button>
            <button
              type="button"
              onClick={() => dispatch(loadFallbackCatalog())}
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
            >
              <WifiOff className="h-4 w-4" />
              Load Offline Demo Catalog
            </button>
          </div>
        </div>
      )}

      {status === 'succeeded' && products.length === 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
            <Search className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-stone-900">
            No matching products found
          </h2>
          <p className="mt-1.5 text-sm text-stone-500">
            Try adjusting your search query, category filter, or price ceiling.
          </p>
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset All Filters
          </button>
        </div>
      )}

      {status === 'succeeded' && products.length > 0 && (
        <>
          <div className="mb-4 flex items-center justify-between text-xs text-stone-500">
            <span>
              Showing{' '}
              <strong className="font-semibold text-stone-900">
                {products.length}
              </strong>{' '}
              of {totalProducts} products
            </span>
            {preferences.selectedCategory !== 'all' && (
              <span>
                Category:{' '}
                <strong className="text-stone-800">
                  {formatCategoryLabel(preferences.selectedCategory)}
                </strong>
              </span>
            )}
          </div>

          <div
            className={
              preferences.viewMode === 'grid'
                ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'
                : 'flex flex-col gap-4'
            }
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                viewMode={preferences.viewMode}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
