import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { analyticsMiddleware } from './middleware/analyticsMiddleware'
import { persistenceMiddleware } from './middleware/persistenceMiddleware'
import { loadPersistedState } from './persistence'
import authReducer from './slices/authSlice'
import cartReducer from './slices/cartSlice'
import ordersReducer from './slices/ordersSlice'
import preferencesReducer from './slices/preferencesSlice'
import productsReducer from './slices/productsSlice'

export const rootReducer = combineReducers({
  products: productsReducer,
  preferences: preferencesReducer,
  cart: cartReducer,
  auth: authReducer,
  orders: ordersReducer,
})

export type RootState = ReturnType<typeof rootReducer>

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(persistenceMiddleware, analyticsMiddleware),
    devTools: true,
  })
}

export const store = createAppStore(loadPersistedState())

export type AppStore = ReturnType<typeof createAppStore>
export type AppDispatch = AppStore['dispatch']
