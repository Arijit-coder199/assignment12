import { describe, expect, it } from 'vitest'
import { MAX_CART_QUANTITY, OFFLINE_FALLBACK_PRODUCTS } from '../constants/storeConfig'
import authReducer, {
  clearAuthError,
  initialAuthState,
  loginUser,
  logoutUser,
} from '../store/slices/authSlice'
import cartReducer, {
  addToCart,
  applyPromoCode,
  clearCart,
  initialCartState,
  removeFromCart,
  removePromoCode,
  updateQuantity,
} from '../store/slices/cartSlice'
import ordersReducer, {
  initialOrdersState,
  placeOrder,
} from '../store/slices/ordersSlice'
import preferencesReducer, {
  initialPreferencesState,
  resetFilters,
  setMaxPrice,
  setMinRating,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setViewMode,
  toggleSimulateApiError,
} from '../store/slices/preferencesSlice'
import productsReducer, {
  fetchProducts,
  initialProductsState,
  loadFallbackCatalog,
} from '../store/slices/productsSlice'
import type { Order } from '../types/ecommerce'

const sampleProduct = OFFLINE_FALLBACK_PRODUCTS[0]
const secondProduct = OFFLINE_FALLBACK_PRODUCTS[1]

describe('cartSlice reducer', () => {
  it('adds items, increments quantities, and respects MAX_CART_QUANTITY', () => {
    let state = cartReducer(
      initialCartState,
      addToCart({ product: sampleProduct, quantity: 2 }),
    )
    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantity).toBe(2)

    state = cartReducer(
      state,
      addToCart({ product: sampleProduct, quantity: 50 }),
    )
    expect(state.items[0].quantity).toBe(MAX_CART_QUANTITY)
  })

  it('updates item quantities and removes item when quantity <= 0', () => {
    let state = cartReducer(
      initialCartState,
      addToCart({ product: sampleProduct, quantity: 2 }),
    )
    state = cartReducer(
      state,
      addToCart({ product: secondProduct, quantity: 1 }),
    )
    state = cartReducer(
      state,
      updateQuantity({ productId: sampleProduct.id, quantity: 5 }),
    )
    expect(state.items.find((i) => i.productId === sampleProduct.id)?.quantity).toBe(5)

    state = cartReducer(
      state,
      updateQuantity({ productId: sampleProduct.id, quantity: 0 }),
    )
    expect(state.items).toHaveLength(1)
    expect(state.items[0].productId).toBe(secondProduct.id)

    state = cartReducer(state, removeFromCart(secondProduct.id))
    expect(state.items).toHaveLength(0)
  })

  it('validates promo codes and clears cart on order fulfillment', () => {
    let state = cartReducer(
      initialCartState,
      addToCart({ product: sampleProduct, quantity: 1 }),
    )

    state = cartReducer(state, applyPromoCode('invalid'))
    expect(state.promoCode).toBeNull()
    expect(state.promoError).toMatch(/invalid/i)

    state = cartReducer(state, applyPromoCode('student10'))
    expect(state.promoCode).toBe('STUDENT10')
    expect(state.promoError).toBeNull()

    state = cartReducer(state, removePromoCode())
    expect(state.promoCode).toBeNull()

    state = cartReducer(state, applyPromoCode('SAVE20'))
    const mockOrder: Order = {
      id: 'ORD-123456',
      userId: 'usr_1',
      createdAt: new Date().toISOString(),
      items: state.items,
      shipping: {
        fullName: 'Test User',
        email: 'test@example.com',
        address: '123 Main',
        city: 'City',
        postalCode: '12345',
        country: 'India',
      },
      paymentMethod: 'card',
      subtotal: 109.95,
      discount: 21.99,
      promoCode: 'SAVE20',
      tax: 7.04,
      total: 95,
      status: 'Confirmed',
    }

    state = cartReducer(
      state,
      placeOrder.fulfilled(mockOrder, 'req-1', {
        userId: 'usr_1',
        items: state.items,
        shipping: mockOrder.shipping,
        paymentMethod: 'card',
        subtotal: 109.95,
        discount: 21.99,
        promoCode: 'SAVE20',
        tax: 7.04,
        total: 95,
      }),
    )
    expect(state.items).toHaveLength(0)
    expect(state.promoCode).toBeNull()

    state = cartReducer(
      cartReducer(initialCartState, addToCart({ product: sampleProduct })),
      clearCart(),
    )
    expect(state.items).toHaveLength(0)
  })
})

describe('preferencesSlice reducer', () => {
  it('updates filters, preferences, simulation flag, and resets filters', () => {
    let state = preferencesReducer(
      initialPreferencesState,
      setSelectedCategory('electronics'),
    )
    state = preferencesReducer(state, setSearchQuery('monitor'))
    state = preferencesReducer(state, setSortBy('price-desc'))
    state = preferencesReducer(state, setMinRating(4))
    state = preferencesReducer(state, setMaxPrice(500))
    state = preferencesReducer(state, setViewMode('list'))
    state = preferencesReducer(state, toggleSimulateApiError(true))

    expect(state.selectedCategory).toBe('electronics')
    expect(state.searchQuery).toBe('monitor')
    expect(state.sortBy).toBe('price-desc')
    expect(state.minRating).toBe(4)
    expect(state.maxPrice).toBe(500)
    expect(state.viewMode).toBe('list')
    expect(state.simulateApiError).toBe(true)

    state = preferencesReducer(state, resetFilters())
    expect(state.selectedCategory).toBe('all')
    expect(state.searchQuery).toBe('')
    expect(state.sortBy).toBe('featured')
    expect(state.minRating).toBe(0)
    expect(state.maxPrice).toBeNull()
    expect(state.viewMode).toBe('list')
  })
})

describe('productsSlice reducer with createEntityAdapter', () => {
  it('handles pending, fulfilled, and rejected fetchProducts actions', () => {
    let state = productsReducer(
      initialProductsState,
      fetchProducts.pending('req-1'),
    )
    expect(state.status).toBe('loading')
    expect(state.error).toBeNull()

    state = productsReducer(
      state,
      fetchProducts.fulfilled(OFFLINE_FALLBACK_PRODUCTS, 'req-1'),
    )
    expect(state.status).toBe('succeeded')
    expect(state.ids).toHaveLength(OFFLINE_FALLBACK_PRODUCTS.length)
    expect(state.entities[sampleProduct.id]?.title).toBe(sampleProduct.title)
    expect(state.isFallbackData).toBe(false)

    state = productsReducer(
      state,
      fetchProducts.rejected(
        new Error('Network down'),
        'req-2',
        undefined,
        'API timeout',
      ),
    )
    expect(state.status).toBe('failed')
    expect(state.error).toBe('API timeout')

    state = productsReducer(state, loadFallbackCatalog())
    expect(state.status).toBe('succeeded')
    expect(state.isFallbackData).toBe(true)
  })
})

describe('authSlice & ordersSlice reducers', () => {
  it('handles login pending/fulfilled/rejected and logout lifecycle', () => {
    let state = authReducer(
      initialAuthState,
      loginUser.pending('req-1', { email: 'a@b.com', password: 'secret' }),
    )
    expect(state.status).toBe('loading')

    state = authReducer(
      state,
      loginUser.rejected(
        null,
        'req-1',
        { email: 'fail@test.com', password: 'fail' },
        'Invalid credentials',
      ),
    )
    expect(state.status).toBe('failed')
    expect(state.isAuthenticated).toBe(false)
    expect(state.error).toBe('Invalid credentials')

    state = authReducer(state, clearAuthError())
    expect(state.error).toBeNull()

    state = authReducer(
      state,
      loginUser.fulfilled(
        {
          user: {
            id: 'usr_1',
            name: 'Aarav Sharma',
            email: 'student@mercato.edu',
            role: 'student',
          },
          token: 'tok_123',
        },
        'req-2',
        { email: 'student@mercato.edu', password: 'password123' },
      ),
    )
    expect(state.isAuthenticated).toBe(true)
    expect(state.user?.email).toBe('student@mercato.edu')

    state = authReducer(state, logoutUser.fulfilled(undefined, 'req-3'))
    expect(state.isAuthenticated).toBe(false)
    expect(state.user).toBeNull()
  })

  it('tracks order placement states and stores normalized order entities', () => {
    let state = ordersReducer(
      initialOrdersState,
      placeOrder.pending('req-1', {
        userId: 'usr_1',
        items: [],
        shipping: {
          fullName: 'A',
          email: 'a@b.com',
          address: 'St',
          city: 'City',
          postalCode: '100',
          country: 'IN',
        },
        paymentMethod: 'upi',
        subtotal: 0,
        discount: 0,
        promoCode: null,
        tax: 0,
        total: 0,
      }),
    )
    expect(state.status).toBe('loading')

    const order: Order = {
      id: 'ORD-999',
      userId: 'usr_1',
      createdAt: '2026-12-14T10:00:00.000Z',
      items: [],
      shipping: {
        fullName: 'A',
        email: 'a@b.com',
        address: 'St',
        city: 'City',
        postalCode: '100',
        country: 'IN',
      },
      paymentMethod: 'upi',
      subtotal: 100,
      discount: 10,
      promoCode: 'STUDENT10',
      tax: 7.2,
      total: 97.2,
      status: 'Confirmed',
    }

    state = ordersReducer(
      state,
      placeOrder.fulfilled(order, 'req-1', {
        userId: 'usr_1',
        items: [],
        shipping: order.shipping,
        paymentMethod: 'upi',
        subtotal: 100,
        discount: 10,
        promoCode: 'STUDENT10',
        tax: 7.2,
        total: 97.2,
      }),
    )
    expect(state.status).toBe('succeeded')
    expect(state.lastOrderId).toBe('ORD-999')
    expect(state.entities['ORD-999']?.total).toBe(97.2)
  })
})
