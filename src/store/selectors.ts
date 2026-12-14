import { createSelector } from '@reduxjs/toolkit'
import { PROMO_CODES, TAX_RATE } from '../constants/storeConfig'
import type { CartTotals, Product } from '../types/ecommerce'
import type { RootState } from './index'
import { orderEntitySelectors } from './slices/ordersSlice'
import { productEntitySelectors } from './slices/productsSlice'

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export const selectAllProducts = (state: RootState) =>
  productEntitySelectors.selectAll(state)

export const selectProductById = (state: RootState, id: number) =>
  productEntitySelectors.selectById(state, id)

export const selectProductIds = (state: RootState) =>
  productEntitySelectors.selectIds(state)

export const selectTotalProducts = (state: RootState) =>
  productEntitySelectors.selectTotal(state)

export const selectProductsStatus = (state: RootState) => state.products.status
export const selectProductsError = (state: RootState) => state.products.error
export const selectPreferences = (state: RootState) => state.preferences
export const selectCartItems = (state: RootState) => state.cart.items
export const selectAppliedPromoCode = (state: RootState) =>
  state.cart.promoCode
export const selectPromoError = (state: RootState) => state.cart.promoError
export const selectAuth = (state: RootState) => state.auth

export const selectAllOrders = (state: RootState) =>
  orderEntitySelectors.selectAll(state)

export const selectOrderById = (state: RootState, orderId: string) =>
  orderEntitySelectors.selectById(state, orderId)

export const selectAvailableCategories = createSelector(
  [selectAllProducts],
  (products): { name: string; count: number }[] => {
    const counts = new Map<string, number>()
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1)
    }

    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ name, count }))
  },
)

export const selectProductPriceBounds = createSelector(
  [selectAllProducts],
  (products): { min: number; max: number } => {
    if (products.length === 0) {
      return { min: 0, max: 1000 }
    }
    let min = Infinity
    let max = 0
    for (const product of products) {
      if (product.price < min) min = product.price
      if (product.price > max) max = product.price
    }
    return {
      min: Math.floor(min),
      max: Math.ceil(max),
    }
  },
)

export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectPreferences],
  (products, preferences): Product[] => {
    const query = preferences.searchQuery.trim().toLowerCase()

    const filtered = products.filter((product) => {
      if (
        preferences.selectedCategory !== 'all' &&
        product.category !== preferences.selectedCategory
      ) {
        return false
      }

      if (product.rating.rate < preferences.minRating) {
        return false
      }

      if (
        preferences.maxPrice !== null &&
        product.price > preferences.maxPrice
      ) {
        return false
      }

      if (query) {
        const matchesTitle = product.title.toLowerCase().includes(query)
        const matchesDescription = product.description
          .toLowerCase()
          .includes(query)
        const matchesCategory = product.category.toLowerCase().includes(query)
        if (!matchesTitle && !matchesDescription && !matchesCategory) {
          return false
        }
      }

      return true
    })

    if (preferences.sortBy === 'featured') {
      return filtered
    }

    const sorted = [...filtered]
    switch (preferences.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'rating-desc':
        sorted.sort((a, b) => b.rating.rate - a.rating.rate)
        break
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title))
        break
    }

    return sorted
  },
)

export const selectCartTotals = createSelector(
  [selectCartItems, selectAppliedPromoCode],
  (items, promoCode): CartTotals => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const rawSubtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    )
    const subtotal = roundCurrency(rawSubtotal)

    const promoRule = promoCode
      ? PROMO_CODES.find((rule) => rule.code === promoCode) ?? null
      : null

    let discount = 0
    let promoValidForSubtotal = false
    let promoStatusMessage: string | null = null

    if (promoRule && subtotal > 0) {
      if (subtotal >= promoRule.minSubtotal) {
        promoValidForSubtotal = true
        discount = roundCurrency((subtotal * promoRule.discountPercent) / 100)
        promoStatusMessage = `${promoRule.code} applied (${promoRule.discountPercent}% off)`
      } else {
        const remaining = roundCurrency(promoRule.minSubtotal - subtotal)
        promoStatusMessage = `Add $${remaining.toFixed(2)} more to unlock ${promoRule.code}`
      }
    }

    const taxableAmount = Math.max(0, roundCurrency(subtotal - discount))
    const tax = roundCurrency(taxableAmount * TAX_RATE)
    const total = roundCurrency(taxableAmount + tax)

    return {
      itemCount,
      uniqueCount: items.length,
      subtotal,
      discount,
      tax,
      total,
      taxRate: TAX_RATE,
      appliedPromo: promoRule,
      promoValidForSubtotal,
      promoStatusMessage,
    }
  },
)

export const selectUserOrders = createSelector(
  [selectAllOrders, selectAuth],
  (orders, auth) => {
    if (!auth.user) return []
    return orders.filter((order) => order.userId === auth.user?.id)
  },
)

export const selectRelatedProducts = createSelector(
  [
    selectAllProducts,
    (_state: RootState, productId: number) => productId,
  ],
  (products, productId): Product[] => {
    const current = products.find((p) => p.id === productId)
    if (!current) return []
    return products
      .filter((p) => p.category === current.category && p.id !== current.id)
      .slice(0, 4)
  },
)
