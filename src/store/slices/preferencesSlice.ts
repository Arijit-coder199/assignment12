import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { SortOption, ViewMode } from '../../types/ecommerce'

export interface PreferencesState {
  selectedCategory: string
  searchQuery: string
  sortBy: SortOption
  minRating: number
  maxPrice: number | null
  viewMode: ViewMode
  simulateApiError: boolean
}

export const initialPreferencesState: PreferencesState = {
  selectedCategory: 'all',
  searchQuery: '',
  sortBy: 'featured',
  minRating: 0,
  maxPrice: null,
  viewMode: 'grid',
  simulateApiError: false,
}

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: initialPreferencesState,
  reducers: {
    setSelectedCategory(state, action: PayloadAction<string>) {
      state.selectedCategory = action.payload
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload
    },
    setSortBy(state, action: PayloadAction<SortOption>) {
      state.sortBy = action.payload
    },
    setMinRating(state, action: PayloadAction<number>) {
      state.minRating = action.payload
    },
    setMaxPrice(state, action: PayloadAction<number | null>) {
      state.maxPrice = action.payload
    },
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload
    },
    toggleSimulateApiError(state, action: PayloadAction<boolean | undefined>) {
      state.simulateApiError =
        typeof action.payload === 'boolean'
          ? action.payload
          : !state.simulateApiError
    },
    resetFilters(state) {
      state.selectedCategory = 'all'
      state.searchQuery = ''
      state.sortBy = 'featured'
      state.minRating = 0
      state.maxPrice = null
    },
  },
})

export const {
  setSelectedCategory,
  setSearchQuery,
  setSortBy,
  setMinRating,
  setMaxPrice,
  setViewMode,
  toggleSimulateApiError,
  resetFilters,
} = preferencesSlice.actions

export default preferencesSlice.reducer
