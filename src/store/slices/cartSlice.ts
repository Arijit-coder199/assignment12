import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { MAX_CART_QUANTITY, PROMO_CODES } from '../../constants/storeConfig'
import type { CartItem, Product } from '../../types/ecommerce'
import { placeOrder } from './ordersSlice'

export interface CartState {
  items: CartItem[]
  promoCode: string | null
  promoError: string | null
  isDrawerOpen: boolean
}

export const initialCartState: CartState = {
  items: [],
  promoCode: null,
  promoError: null,
  isDrawerOpen: false,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addToCart(
      state,
      action: PayloadAction<{ product: Product; quantity?: number }>,
    ) {
      const { product, quantity = 1 } = action.payload
      const increment = Math.max(1, Math.floor(quantity))
      const existing = state.items.find((item) => item.productId === product.id)

      if (existing) {
        existing.quantity = Math.min(
          MAX_CART_QUANTITY,
          existing.quantity + increment,
        )
      } else {
        state.items.push({
          productId: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          category: product.category,
          quantity: Math.min(MAX_CART_QUANTITY, increment),
        })
      }
    },
    updateQuantity(
      state,
      action: PayloadAction<{ productId: number; quantity: number }>,
    ) {
      const { productId, quantity } = action.payload
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.productId !== productId)
        return
      }
      const existing = state.items.find((item) => item.productId === productId)
      if (existing) {
        existing.quantity = Math.min(MAX_CART_QUANTITY, Math.floor(quantity))
      }
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      )
    },
    applyPromoCode(state, action: PayloadAction<string>) {
      const normalized = action.payload.trim().toUpperCase()
      if (!normalized) {
        state.promoError = 'Enter a promo code to apply.'
        return
      }

      const match = PROMO_CODES.find((rule) => rule.code === normalized)
      if (!match) {
        state.promoError = `Promo code "${normalized}" is invalid. Try STUDENT10, WELCOME15, or SAVE20.`
        return
      }

      state.promoCode = match.code
      state.promoError = null
    },
    removePromoCode(state) {
      state.promoCode = null
      state.promoError = null
    },
    clearCart(state) {
      state.items = []
      state.promoCode = null
      state.promoError = null
    },
    setCartDrawerOpen(state, action: PayloadAction<boolean>) {
      state.isDrawerOpen = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(placeOrder.fulfilled, (state) => {
      state.items = []
      state.promoCode = null
      state.promoError = null
      state.isDrawerOpen = false
    })
  },
})

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  removePromoCode,
  clearCart,
  setCartDrawerOpen,
} = cartSlice.actions

export default cartSlice.reducer
