import {
  createAsyncThunk,
  createEntityAdapter,
  createSlice,
  type EntityState,
} from '@reduxjs/toolkit'
import { OFFLINE_FALLBACK_PRODUCTS } from '../../constants/storeConfig'
import {
  fetchProductByIdFromApi,
  fetchProductsFromApi,
} from '../../services/fakeStoreApi'
import type { Product, RequestStatus } from '../../types/ecommerce'

export const productsAdapter = createEntityAdapter<Product>()

export interface ProductsExtraState {
  status: RequestStatus
  error: string | null
  singleStatus: RequestStatus
  singleError: string | null
  lastFetchedAt: string | null
  isFallbackData: boolean
}

export type ProductsState = EntityState<Product, number> & ProductsExtraState

export const initialProductsState: ProductsState =
  productsAdapter.getInitialState({
    status: 'idle',
    error: null,
    singleStatus: 'idle',
    singleError: null,
    lastFetchedAt: null,
    isFallbackData: false,
  })

interface StateWithPreferences {
  preferences?: {
    simulateApiError?: boolean
  }
}

export const fetchProducts = createAsyncThunk<
  Product[],
  { simulateFailure?: boolean } | void,
  { state: StateWithPreferences; rejectValue: string }
>('products/fetchProducts', async (arg, { getState, rejectWithValue }) => {
  const stateFailure = Boolean(getState().preferences?.simulateApiError)
  const shouldFail = arg?.simulateFailure ?? stateFailure

  try {
    return await fetchProductsFromApi(shouldFail)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch products'
    return rejectWithValue(message)
  }
})

export const fetchProductById = createAsyncThunk<
  Product,
  { id: number; simulateFailure?: boolean },
  { state: StateWithPreferences; rejectValue: string }
>('products/fetchProductById', async ({ id, simulateFailure }, { getState, rejectWithValue }) => {
  const stateFailure = Boolean(getState().preferences?.simulateApiError)
  const shouldFail = simulateFailure ?? stateFailure

  try {
    return await fetchProductByIdFromApi(id, shouldFail)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : `Failed to fetch product #${id}`
    return rejectWithValue(message)
  }
})

const productsSlice = createSlice({
  name: 'products',
  initialState: initialProductsState,
  reducers: {
    loadFallbackCatalog(state) {
      productsAdapter.setAll(state, OFFLINE_FALLBACK_PRODUCTS)
      state.status = 'succeeded'
      state.error = null
      state.lastFetchedAt = new Date().toISOString()
      state.isFallbackData = true
    },
    clearProductsError(state) {
      state.error = null
      state.singleError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        productsAdapter.setAll(state, action.payload)
        state.status = 'succeeded'
        state.error = null
        state.lastFetchedAt = new Date().toISOString()
        state.isFallbackData = false
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          action.payload ?? action.error.message ?? 'Unable to load products'
      })
      .addCase(fetchProductById.pending, (state) => {
        state.singleStatus = 'loading'
        state.singleError = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        productsAdapter.upsertOne(state, action.payload)
        state.singleStatus = 'succeeded'
        state.singleError = null
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.singleStatus = 'failed'
        state.singleError =
          action.payload ?? action.error.message ?? 'Unable to load product'
      })
  },
})

export const { loadFallbackCatalog, clearProductsError } = productsSlice.actions

export const productEntitySelectors = productsAdapter.getSelectors(
  (state: { products: ProductsState }) => state.products,
)

export default productsSlice.reducer
