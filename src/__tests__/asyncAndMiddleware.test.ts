import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OFFLINE_FALLBACK_PRODUCTS, STORAGE_KEYS } from '../constants/storeConfig'
import { analyticsBus } from '../services/analyticsBus'
import { createAppStore } from '../store'
import { loadPersistedState } from '../store/persistence'
import { selectCartTotals, selectTotalProducts } from '../store/selectors'
import { loginUser, logoutUser } from '../store/slices/authSlice'
import { addToCart, applyPromoCode } from '../store/slices/cartSlice'
import { placeOrder } from '../store/slices/ordersSlice'
import {
  setSelectedCategory,
  setSortBy,
  setViewMode,
} from '../store/slices/preferencesSlice'
import { fetchProducts } from '../store/slices/productsSlice'

describe('async thunks, action analytics middleware, and state persistence', () => {
  beforeEach(() => {
    analyticsBus.clear()
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches products from API, logs pending/fulfilled lifecycle, and normalizes entities', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(OFFLINE_FALLBACK_PRODUCTS), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const store = createAppStore()
    await store.dispatch(fetchProducts())

    const state = store.getState()
    expect(state.products.status).toBe('succeeded')
    expect(selectTotalProducts(state)).toBe(OFFLINE_FALLBACK_PRODUCTS.length)

    const actions = analyticsBus.getSnapshot()
    expect(actions.some((a) => a.actionType === 'products/fetchProducts/pending')).toBe(true)
    const fulfilled = actions.find(
      (a) => a.actionType === 'products/fetchProducts/fulfilled',
    )
    expect(fulfilled).toBeDefined()
    expect(fulfilled?.category).toBe('async-fulfilled')
    expect(typeof fulfilled?.durationMs).toBe('number')
  })

  it('logs rejected lifecycle when API fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Service Unavailable', { status: 503 }),
    )

    const store = createAppStore()
    await store.dispatch(fetchProducts())

    expect(store.getState().products.status).toBe('failed')
    expect(store.getState().products.error).toContain('503')

    const rejected = analyticsBus
      .getSnapshot()
      .find((a) => a.actionType === 'products/fetchProducts/rejected')
    expect(rejected?.category).toBe('async-rejected')
  })

  it('handles async login, rejected login, logout, and checkout order flow', async () => {
    const store = createAppStore()

    await store.dispatch(
      loginUser({ email: 'fail@test.com', password: 'fail', delayMs: 10 }),
    )
    expect(store.getState().auth.isAuthenticated).toBe(false)
    expect(store.getState().auth.status).toBe('failed')

    await store.dispatch(
      loginUser({
        email: 'student@mercato.edu',
        password: 'password123',
        delayMs: 10,
      }),
    )
    expect(store.getState().auth.isAuthenticated).toBe(true)
    expect(store.getState().auth.user?.name).toBe('Aarav Sharma')

    store.dispatch(
      addToCart({ product: OFFLINE_FALLBACK_PRODUCTS[0], quantity: 1 }),
    )
    store.dispatch(applyPromoCode('STUDENT10'))
    const totals = selectCartTotals(store.getState())

    await store.dispatch(
      placeOrder({
        userId: store.getState().auth.user!.id,
        items: store.getState().cart.items,
        shipping: {
          fullName: 'Aarav Sharma',
          email: 'student@mercato.edu',
          address: 'Campus Hall 4',
          city: 'Bengaluru',
          postalCode: '560001',
          country: 'India',
        },
        paymentMethod: 'card',
        subtotal: totals.subtotal,
        discount: totals.discount,
        promoCode: 'STUDENT10',
        tax: totals.tax,
        total: totals.total,
        delayMs: 10,
      }),
    )

    expect(store.getState().orders.ids).toHaveLength(1)
    expect(store.getState().cart.items).toHaveLength(0)

    await store.dispatch(logoutUser({ delayMs: 5 }))
    expect(store.getState().auth.isAuthenticated).toBe(false)
  })

  it('persists cart, preferences, auth, and orders across store reloads', async () => {
    const store1 = createAppStore()
    store1.dispatch(
      addToCart({ product: OFFLINE_FALLBACK_PRODUCTS[0], quantity: 2 }),
    )
    store1.dispatch(applyPromoCode('STUDENT10'))
    store1.dispatch(setSelectedCategory('electronics'))
    store1.dispatch(setSortBy('price-asc'))
    store1.dispatch(setViewMode('list'))
    await store1.dispatch(
      loginUser({
        email: 'student@mercato.edu',
        password: 'password123',
        delayMs: 5,
      }),
    )

    expect(window.localStorage.getItem(STORAGE_KEYS.cart)).toBeTruthy()
    expect(window.localStorage.getItem(STORAGE_KEYS.preferences)).toBeTruthy()
    expect(window.localStorage.getItem(STORAGE_KEYS.auth)).toBeTruthy()

    // Simulate browser refresh by hydrating a brand-new Redux store
    const rehydratedStore = createAppStore(loadPersistedState())
    const restored = rehydratedStore.getState()

    expect(restored.cart.items).toHaveLength(1)
    expect(restored.cart.items[0].quantity).toBe(2)
    expect(restored.cart.promoCode).toBe('STUDENT10')
    expect(restored.preferences.selectedCategory).toBe('electronics')
    expect(restored.preferences.sortBy).toBe('price-asc')
    expect(restored.preferences.viewMode).toBe('list')
    expect(restored.auth.isAuthenticated).toBe(true)
    expect(restored.auth.user?.email).toBe('student@mercato.edu')
  })
})
