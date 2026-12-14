import type { Product, PromoCodeRule } from '../types/ecommerce'

export const TAX_RATE = 0.08
export const MAX_CART_QUANTITY = 20

export const STORAGE_KEYS = {
  cart: 'mercato_rtk_cart_v1',
  auth: 'mercato_rtk_auth_v1',
  orders: 'mercato_rtk_orders_v1',
  preferences: 'mercato_rtk_preferences_v1',
} as const

export const PROMO_CODES: PromoCodeRule[] = [
  {
    code: 'STUDENT10',
    discountPercent: 10,
    minSubtotal: 0,
    description: '10% off any order',
  },
  {
    code: 'WELCOME15',
    discountPercent: 15,
    minSubtotal: 50,
    description: '15% off orders $50+',
  },
  {
    code: 'SAVE20',
    discountPercent: 20,
    minSubtotal: 100,
    description: '20% off orders $100+',
  },
]

export const DEMO_ACCOUNTS = [
  {
    label: 'Student Account',
    email: 'student@mercato.edu',
    password: 'password123',
    name: 'Aarav Sharma',
    role: 'student' as const,
  },
  {
    label: 'Member Account',
    email: 'elena@mercato.shop',
    password: 'password123',
    name: 'Elena Vance',
    role: 'customer' as const,
  },
]

export const OFFLINE_FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
    price: 109.95,
    description:
      'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: 'Mens Casual Premium Slim Fit T-Shirts',
    price: 22.3,
    description:
      'Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight and soft fabric.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_t.png',
    rating: { rate: 4.1, count: 259 },
  },
  {
    id: 5,
    title: "John Hardy Women's Legends Naga Gold & Silver Dragon Bracelet",
    price: 695,
    description:
      'From our Legends Collection, the Naga was inspired by the mythical water dragon that protects the ocean pearl.',
    category: 'jewelery',
    image: 'https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_t.png',
    rating: { rate: 4.6, count: 400 },
  },
  {
    id: 9,
    title: 'WD 2TB Elements Portable External Hard Drive - USB 3.0',
    price: 64,
    description:
      'USB 3.0 and USB 2.0 compatibility with fast data transfers and high capacity for reliable backup.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_t.png',
    rating: { rate: 3.3, count: 203 },
  },
  {
    id: 14,
    title: 'Samsung 49-Inch CHG90 144Hz Curved Gaming Monitor',
    price: 999.99,
    description:
      '49 inch super ultra wide 32:9 curved gaming monitor with dual 27 inch screen side by side and QLED technology.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_t.png',
    rating: { rate: 2.2, count: 140 },
  },
  {
    id: 15,
    title: "BIYLACLESEN Women's 3-in-1 Snowboard Jacket Winter Coats",
    price: 56.99,
    description:
      'Standard US size winter jacket with warm fleece liner, detachable hood, and windproof shell.',
    category: "women's clothing",
    image: 'https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_t.png',
    rating: { rate: 2.6, count: 235 },
  },
]
