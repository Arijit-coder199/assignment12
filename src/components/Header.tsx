import {
  Activity,
  Lock,
  LogOut,
  Package,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectAuth, selectCartTotals } from '../store/selectors'
import { logoutUser } from '../store/slices/authSlice'
import { setCartDrawerOpen } from '../store/slices/cartSlice'

interface HeaderProps {
  onOpenInspector: () => void
  actionCount: number
}

export function Header({ onOpenInspector, actionCount }: HeaderProps) {
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector(selectAuth)
  const { itemCount } = useAppSelector(selectCartTotals)

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-stone-900 text-white'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white">
              <ShoppingBag className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <span className="font-serif text-xl tracking-tight text-stone-900">
                Mercato
              </span>
              <span className="ml-2 hidden rounded-md border border-stone-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-stone-600 sm:inline-block">
                RTK Store
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Catalog
            </NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              Cart
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-stone-400" />}
              <Package className="h-3.5 w-3.5" />
              Orders
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenInspector}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-50"
          >
            <Activity className="h-3.5 w-3.5 text-orange-600" />
            <span className="hidden sm:inline">RTK Inspector</span>
            <span className="rounded-full bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stone-800">
              {actionCount}
            </span>
          </button>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/orders"
                className="hidden items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 sm:inline-flex"
              >
                <UserIcon className="h-3.5 w-3.5 text-stone-500" />
                <span>{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => dispatch(logoutUser())}
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-100"
            >
              <UserIcon className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            aria-label="Open shopping cart"
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-700"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="rounded-full bg-orange-500 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Compact mobile nav */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-center gap-2 border-t border-stone-100 px-4 py-2 md:hidden"
      >
        <NavLink to="/" end className={navLinkClass}>
          Catalog
        </NavLink>
        <NavLink to="/cart" className={navLinkClass}>
          Cart ({itemCount})
        </NavLink>
        <NavLink to="/orders" className={navLinkClass}>
          Orders
        </NavLink>
      </nav>
    </header>
  )
}
