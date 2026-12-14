import {
  createAsyncThunk,
  createEntityAdapter,
  createSlice,
  type EntityState,
} from '@reduxjs/toolkit'
import { delay } from '../../services/fakeStoreApi'
import type {
  CartItem,
  Order,
  PaymentMethod,
  RequestStatus,
  ShippingDetails,
} from '../../types/ecommerce'

export const ordersAdapter = createEntityAdapter<Order>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
})

export interface OrdersExtraState {
  status: RequestStatus
  error: string | null
  lastOrderId: string | null
}

export type OrdersState = EntityState<Order, string> & OrdersExtraState

export const initialOrdersState: OrdersState = ordersAdapter.getInitialState({
  status: 'idle',
  error: null,
  lastOrderId: null,
})

export interface PlaceOrderPayload {
  userId: string
  items: CartItem[]
  shipping: ShippingDetails
  paymentMethod: PaymentMethod
  subtotal: number
  discount: number
  promoCode: string | null
  tax: number
  total: number
  simulateFailure?: boolean
  delayMs?: number
}

export const placeOrder = createAsyncThunk<
  Order,
  PlaceOrderPayload,
  { rejectValue: string }
>('orders/placeOrder', async (payload, { rejectWithValue }) => {
  await delay(payload.delayMs ?? 700)

  if (payload.simulateFailure) {
    return rejectWithValue(
      'Payment gateway declined the transaction (Simulated Checkout Error). Please retry.',
    )
  }

  if (payload.items.length === 0) {
    return rejectWithValue('Cannot place an order with an empty cart.')
  }

  const orderNumber = Math.floor(100000 + Math.random() * 900000)
  const order: Order = {
    id: `ORD-${orderNumber}`,
    userId: payload.userId,
    createdAt: new Date().toISOString(),
    items: payload.items.map((item) => ({ ...item })),
    shipping: { ...payload.shipping },
    paymentMethod: payload.paymentMethod,
    subtotal: payload.subtotal,
    discount: payload.discount,
    promoCode: payload.promoCode,
    tax: payload.tax,
    total: payload.total,
    status: 'Confirmed',
  }

  return order
})

const ordersSlice = createSlice({
  name: 'orders',
  initialState: initialOrdersState,
  reducers: {
    resetCheckoutStatus(state) {
      state.status = 'idle'
      state.error = null
    },
    clearOrderHistory(state) {
      ordersAdapter.removeAll(state)
      state.lastOrderId = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        ordersAdapter.addOne(state, action.payload)
        state.status = 'succeeded'
        state.error = null
        state.lastOrderId = action.payload.id
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          action.payload ?? action.error.message ?? 'Order placement failed'
      })
  },
})

export const { resetCheckoutStatus, clearOrderHistory } = ordersSlice.actions

export const orderEntitySelectors = ordersAdapter.getSelectors(
  (state: { orders: OrdersState }) => state.orders,
)

export default ordersSlice.reducer
