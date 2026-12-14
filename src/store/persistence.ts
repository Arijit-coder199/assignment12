import { STORAGE_KEYS } from '../constants/storeConfig'
import type { Order } from '../types/ecommerce'
import { initialAuthState, type AuthState } from './slices/authSlice'
import { initialCartState, type CartState } from './slices/cartSlice'
import {
  initialOrdersState,
  ordersAdapter,
  type OrdersState,
} from './slices/ordersSlice'
import {
  initialPreferencesState,
  type PreferencesState,
} from './slices/preferencesSlice'

export interface PersistedAppSliceState {
  cart?: CartState
  auth?: AuthState
  orders?: OrdersState
  preferences?: PreferencesState
}

function readStorageJson<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function writeStorageJson(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
}

export function loadPersistedState(): PersistedAppSliceState {
  const persisted: PersistedAppSliceState = {}

  const savedCart = readStorageJson<{
    items?: CartState['items']
    promoCode?: string | null
  }>(STORAGE_KEYS.cart)
  if (savedCart && Array.isArray(savedCart.items)) {
    persisted.cart = {
      ...initialCartState,
      items: savedCart.items,
      promoCode: savedCart.promoCode ?? null,
    }
  }

  const savedAuth = readStorageJson<{
    user?: AuthState['user']
    token?: string | null
    isAuthenticated?: boolean
    lastLoginAt?: string | null
  }>(STORAGE_KEYS.auth)
  if (savedAuth && savedAuth.isAuthenticated && savedAuth.user) {
    persisted.auth = {
      ...initialAuthState,
      user: savedAuth.user,
      token: savedAuth.token ?? null,
      isAuthenticated: true,
      status: 'succeeded',
      lastLoginAt: savedAuth.lastLoginAt ?? null,
    }
  }

  const savedOrders = readStorageJson<Order[]>(STORAGE_KEYS.orders)
  if (Array.isArray(savedOrders) && savedOrders.length > 0) {
    persisted.orders = ordersAdapter.setAll(
      { ...initialOrdersState },
      savedOrders,
    )
  }

  const savedPreferences = readStorageJson<Partial<PreferencesState>>(
    STORAGE_KEYS.preferences,
  )
  if (savedPreferences && typeof savedPreferences === 'object') {
    persisted.preferences = {
      ...initialPreferencesState,
      selectedCategory:
        typeof savedPreferences.selectedCategory === 'string'
          ? savedPreferences.selectedCategory
          : initialPreferencesState.selectedCategory,
      searchQuery:
        typeof savedPreferences.searchQuery === 'string'
          ? savedPreferences.searchQuery
          : initialPreferencesState.searchQuery,
      sortBy: savedPreferences.sortBy ?? initialPreferencesState.sortBy,
      minRating:
        typeof savedPreferences.minRating === 'number'
          ? savedPreferences.minRating
          : initialPreferencesState.minRating,
      maxPrice:
        typeof savedPreferences.maxPrice === 'number' ||
        savedPreferences.maxPrice === null
          ? savedPreferences.maxPrice
          : initialPreferencesState.maxPrice,
      viewMode: savedPreferences.viewMode ?? initialPreferencesState.viewMode,
      simulateApiError: Boolean(savedPreferences.simulateApiError),
    }
  }

  return persisted
}

export function clearPersistedState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key)
    })
  } catch {
    // Ignore storage removal errors
  }
}
