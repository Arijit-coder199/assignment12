import type { Middleware } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants/storeConfig'
import { writeStorageJson } from '../persistence'
import type { AuthState } from '../slices/authSlice'
import type { CartState } from '../slices/cartSlice'
import type { OrdersState } from '../slices/ordersSlice'
import type { PreferencesState } from '../slices/preferencesSlice'

interface PersistableRootState {
  cart: CartState
  auth: AuthState
  orders: OrdersState
  preferences: PreferencesState
}

export const persistenceMiddleware: Middleware =
  (storeApi) => (next) => (action) => {
    const result = next(action)

    if (
      typeof action !== 'object' ||
      action === null ||
      !('type' in action) ||
      typeof (action as { type?: unknown }).type !== 'string'
    ) {
      return result
    }

    const actionType = (action as { type: string }).type
    const state = storeApi.getState() as PersistableRootState

    if (
      actionType.startsWith('cart/') ||
      actionType === 'orders/placeOrder/fulfilled'
    ) {
      writeStorageJson(STORAGE_KEYS.cart, {
        items: state.cart.items,
        promoCode: state.cart.promoCode,
      })
    }

    if (actionType.startsWith('auth/')) {
      writeStorageJson(STORAGE_KEYS.auth, {
        user: state.auth.user,
        token: state.auth.token,
        isAuthenticated: state.auth.isAuthenticated,
        lastLoginAt: state.auth.lastLoginAt,
      })
    }

    if (actionType.startsWith('orders/')) {
      const orderList = state.orders.ids
        .map((id) => state.orders.entities[id])
        .filter((order): order is NonNullable<typeof order> => Boolean(order))
      writeStorageJson(STORAGE_KEYS.orders, orderList)
    }

    if (actionType.startsWith('preferences/')) {
      writeStorageJson(STORAGE_KEYS.preferences, state.preferences)
    }

    return result
  }
