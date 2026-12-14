import {
  Activity,
  AlertTriangle,
  Database,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { analyticsBus } from '../services/analyticsBus'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { clearPersistedState } from '../store/persistence'
import {
  selectAuth,
  selectCartTotals,
  selectFilteredProducts,
  selectPreferences,
  selectProductsStatus,
  selectTotalProducts,
} from '../store/selectors'
import { clearCart } from '../store/slices/cartSlice'
import { resetFilters, toggleSimulateApiError } from '../store/slices/preferencesSlice'
import { fetchProducts } from '../store/slices/productsSlice'
import { formatCurrency } from '../utils/formatters'

interface RTKInspectorDrawerProps {
  isOpen: boolean
  onClose: () => void
}

const BADGE_STYLES = {
  sync: 'bg-stone-100 text-stone-700',
  'async-pending': 'bg-amber-100 text-amber-800',
  'async-fulfilled': 'bg-emerald-100 text-emerald-800',
  'async-rejected': 'bg-red-100 text-red-800',
} as const

export function RTKInspectorDrawer({
  isOpen,
  onClose,
}: RTKInspectorDrawerProps) {
  const dispatch = useAppDispatch()
  const entries = useSyncExternalStore(
    analyticsBus.subscribe,
    analyticsBus.getSnapshot,
  )

  const totalProducts = useAppSelector(selectTotalProducts)
  const productsStatus = useAppSelector(selectProductsStatus)
  const filteredProducts = useAppSelector(selectFilteredProducts)
  const cartTotals = useAppSelector(selectCartTotals)
  const preferences = useAppSelector(selectPreferences)
  const auth = useAppSelector(selectAuth)

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Redux Toolkit Inspector"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-stone-950 text-stone-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-orange-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                RTK Store & Middleware Inspector
              </h2>
              <p className="text-xs text-stone-400">
                Entity Adapter • Memoized Selectors • Analytics Middleware
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close RTK Inspector"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Simulation controls */}
          <section className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
            <h3 className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
              Async Flow & Persistence Controls
            </h3>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => dispatch(toggleSimulateApiError())}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  preferences.simulateApiError
                    ? 'border-red-500/60 bg-red-500/15 text-red-300'
                    : 'border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {preferences.simulateApiError
                  ? 'API Failure Mode: ON'
                  : 'Simulate API Failure'}
              </button>

              <button
                type="button"
                onClick={() => dispatch(fetchProducts())}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-stone-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Dispatch fetchProducts()
              </button>

              <button
                type="button"
                onClick={() => {
                  clearPersistedState()
                  dispatch(clearCart())
                  dispatch(resetFilters())
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-300 hover:bg-stone-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Reset Cart & Storage
              </button>
            </div>
          </section>

          {/* State & memoized selector metrics */}
          <section className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-orange-400" />
              <h3 className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                Normalized Store & Memoized Selectors
              </h3>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs">
              <div className="rounded-lg bg-stone-950 p-2.5">
                <div className="text-stone-500">productsAdapter.total</div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {totalProducts} entities
                </div>
              </div>
              <div className="rounded-lg bg-stone-950 p-2.5">
                <div className="text-stone-500">products.status</div>
                <div className="mt-0.5 text-sm font-semibold text-orange-300">
                  {productsStatus}
                </div>
              </div>
              <div className="rounded-lg bg-stone-950 p-2.5">
                <div className="text-stone-500">selectFilteredProducts</div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {filteredProducts.length} matched
                </div>
              </div>
              <div className="rounded-lg bg-stone-950 p-2.5">
                <div className="text-stone-500">selectCartTotals.total</div>
                <div className="mt-0.5 text-sm font-semibold text-emerald-300">
                  {formatCurrency(cartTotals.total)} ({cartTotals.itemCount} qty)
                </div>
              </div>
              <div className="col-span-2 rounded-lg bg-stone-950 p-2.5">
                <div className="text-stone-500">auth.session</div>
                <div className="mt-0.5 truncate text-stone-200">
                  {auth.isAuthenticated && auth.user
                    ? `${auth.user.email} (${auth.user.role})`
                    : 'Unauthenticated (Protected routes locked)'}
                </div>
              </div>
            </div>
          </section>

          {/* Dispatched action stream */}
          <section className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                Dispatched Actions ({entries.length})
              </h3>
              <button
                type="button"
                onClick={() => analyticsBus.clear()}
                className="text-xs text-stone-400 hover:text-white"
              >
                Clear log
              </button>
            </div>

            {entries.length === 0 ? (
              <p className="mt-3 text-xs text-stone-500">
                Interact with the storefront to observe live dispatched actions.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-lg border border-stone-800 bg-stone-950/90 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono font-medium text-stone-100">
                        {entry.actionType}
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          BADGE_STYLES[entry.category]
                        }`}
                      >
                        {entry.category}
                        {typeof entry.durationMs === 'number'
                          ? ` • ${entry.durationMs}ms`
                          : ''}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-stone-400">
                      <span className="truncate">{entry.summary}</span>
                      <span className="shrink-0 font-mono text-[10px] text-stone-500">
                        {entry.timestamp}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  )
}
