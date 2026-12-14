export interface ProductRating {
  rate: number
  count: number
}

export interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating: ProductRating
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'title-asc'

export type ViewMode = 'grid' | 'list'

export interface CartItem {
  productId: number
  title: string
  price: number
  image: string
  category: string
  quantity: number
}

export interface PromoCodeRule {
  code: string
  discountPercent: number
  minSubtotal: number
  description: string
}

export interface CartTotals {
  itemCount: number
  uniqueCount: number
  subtotal: number
  discount: number
  tax: number
  total: number
  taxRate: number
  appliedPromo: PromoCodeRule | null
  promoValidForSubtotal: boolean
  promoStatusMessage: string | null
}

export interface User {
  id: string
  name: string
  email: string
  role: 'student' | 'customer'
}

export interface ShippingDetails {
  fullName: string
  email: string
  address: string
  city: string
  postalCode: string
  country: string
}

export type PaymentMethod = 'card' | 'upi' | 'cod'

export type OrderStatus = 'Confirmed' | 'Processing' | 'Shipped'

export interface Order {
  id: string
  userId: string
  createdAt: string
  items: CartItem[]
  shipping: ShippingDetails
  paymentMethod: PaymentMethod
  subtotal: number
  discount: number
  promoCode: string | null
  tax: number
  total: number
  status: OrderStatus
}

export type AnalyticsCategory =
  | 'sync'
  | 'async-pending'
  | 'async-fulfilled'
  | 'async-rejected'

export interface AnalyticsEntry {
  id: string
  timestamp: string
  actionType: string
  category: AnalyticsCategory
  durationMs?: number
  summary: string
}
