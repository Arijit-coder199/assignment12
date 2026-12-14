import { describe, expect, it } from 'vitest'
import { OFFLINE_FALLBACK_PRODUCTS } from '../constants/storeConfig'
import type { RootState } from '../store'
import {
  selectAvailableCategories,
  selectCartTotals,
  selectFilteredProducts,
  selectProductPriceBounds,
  selectRelatedProducts,
  selectUserOrders,
} from '../store/selectors'
import { initialAuthState } from '../store/slices/authSlice'
import { initialCartState } from '../store/slices/cartSlice'
import { initialOrdersState, ordersAdapter } from '../store/slices/ordersSlice'
import { initialPreferencesState } from '../store/slices/preferencesSlice'
import {
  initialProductsState,
  productsAdapter,
} from '../store/slices/productsSlice'

function buildRootState(overrides?: Partial<RootState>): RootState {
  return {
    products: productsAdapter.setAll(
      { ...initialProductsState, status: 'succeeded' },
      OFFLINE_FALLBACK_PRODUCTS,
    ),
    preferences: { ...initialPreferencesState },
    cart: { ...initialCartState },
    auth: { ...initialAuthState },
    orders: { ...initialOrdersState },
    ...overrides,
  }
}

describe('memoized selectors', () => {
  it('filters by category, search query, rating, maxPrice and sorts properly', () => {
    const base = buildRootState({
      preferences: {
        ...initialPreferencesState,
        selectedCategory: 'electronics',
        sortBy: 'price-desc',
      },
    })

    const electronics = selectFilteredProducts(base)
    expect(electronics).toHaveLength(2)
    expect(electronics[0].price).toBeGreaterThan(electronics[1].price)

    const searched = selectFilteredProducts({
      ...base,
      preferences: {
        ...initialPreferencesState,
        searchQuery: 'samsung',
      },
    })
    expect(searched).toHaveLength(1)
    expect(searched[0].id).toBe(14)

    const highRated = selectFilteredProducts({
      ...base,
      preferences: {
        ...initialPreferencesState,
        minRating: 4,
      },
    })
    expect(highRated.every((p) => p.rating.rate >= 4)).toBe(true)

    const cappedPrice = selectFilteredProducts({
      ...base,
      preferences: {
        ...initialPreferencesState,
        maxPrice: 70,
        sortBy: 'price-asc',
      },
    })
    expect(cappedPrice.every((p) => p.price <= 70)).toBe(true)
    expect(cappedPrice[0].price).toBeLessThanOrEqual(cappedPrice[1].price)
  })

  it('memoizes selectFilteredProducts across unrelated cart state updates', () => {
    const state1 = buildRootState()
    const firstResult = selectFilteredProducts(state1)

    const state2: RootState = {
      ...state1,
      cart: {
        ...state1.cart,
        promoCode: 'STUDENT10',
      },
    }
    const secondResult = selectFilteredProducts(state2)
    expect(secondResult).toBe(firstResult)
  })

  it('calculates subtotal, promo discount, 8% tax, final price and memoizes', () => {
    const state1 = buildRootState({
      cart: {
        ...initialCartState,
        items: [
          {
            productId: 1,
            title: 'Backpack',
            price: 100,
            image: '',
            category: "men's clothing",
            quantity: 1,
          },
          {
            productId: 2,
            title: 'T-Shirt',
            price: 25,
            image: '',
            category: "men's clothing",
            quantity: 2,
          },
        ],
        promoCode: 'SAVE20',
      },
    })

    const totals = selectCartTotals(state1)
    expect(totals.itemCount).toBe(3)
    expect(totals.subtotal).toBe(150)
    expect(totals.promoValidForSubtotal).toBe(true)
    expect(totals.discount).toBe(30)
    // Taxable = 150 - 30 = 120; 8% of 120 = 9.60; Total = 129.60
    expect(totals.tax).toBe(9.6)
    expect(totals.total).toBe(129.6)

    // Unrelated preference change keeps memoized reference identical
    const state2: RootState = {
      ...state1,
      preferences: { ...state1.preferences, searchQuery: 'jacket' },
    }
    expect(selectCartTotals(state2)).toBe(totals)
  })

  it('handles minimum subtotal promo threshold cleanly', () => {
    const state = buildRootState({
      cart: {
        ...initialCartState,
        items: [
          {
            productId: 2,
            title: 'T-Shirt',
            price: 40,
            image: '',
            category: "men's clothing",
            quantity: 1,
          },
        ],
        promoCode: 'SAVE20',
      },
    })

    const totals = selectCartTotals(state)
    expect(totals.promoValidForSubtotal).toBe(false)
    expect(totals.discount).toBe(0)
    expect(totals.promoStatusMessage).toMatch(/Add \$60\.00 more/)
    expect(totals.tax).toBe(3.2)
    expect(totals.total).toBe(43.2)
  })

  it('computes categories, price bounds, related products, and user orders', () => {
    const state = buildRootState({
      auth: {
        ...initialAuthState,
        isAuthenticated: true,
        user: {
          id: 'usr_a',
          name: 'Student',
          email: 's@mercato.edu',
          role: 'student',
        },
      },
      orders: ordersAdapter.setAll(initialOrdersState, [
        {
          id: 'ORD-1',
          userId: 'usr_a',
          createdAt: '2026-12-14T10:00:00.000Z',
          items: [],
          shipping: {
            fullName: 'S',
            email: 's@mercato.edu',
            address: '1',
            city: 'C',
            postalCode: '1',
            country: 'IN',
          },
          paymentMethod: 'card',
          subtotal: 50,
          discount: 0,
          promoCode: null,
          tax: 4,
          total: 54,
          status: 'Confirmed',
        },
        {
          id: 'ORD-2',
          userId: 'usr_other',
          createdAt: '2026-12-14T11:00:00.000Z',
          items: [],
          shipping: {
            fullName: 'O',
            email: 'o@mercato.edu',
            address: '2',
            city: 'C',
            postalCode: '1',
            country: 'IN',
          },
          paymentMethod: 'cod',
          subtotal: 30,
          discount: 0,
          promoCode: null,
          tax: 2.4,
          total: 32.4,
          status: 'Confirmed',
        },
      ]),
    })

    const categories = selectAvailableCategories(state)
    expect(categories.map((c) => c.name)).toContain('electronics')

    const bounds = selectProductPriceBounds(state)
    expect(bounds.min).toBe(22)
    expect(bounds.max).toBe(1000)

    const related = selectRelatedProducts(state, 1)
    expect(related.every((p) => p.category === "men's clothing" && p.id !== 1)).toBe(true)

    const userOrders = selectUserOrders(state)
    expect(userOrders).toHaveLength(1)
    expect(userOrders[0].id).toBe('ORD-1')
  })
})
