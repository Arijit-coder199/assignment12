# Mercato — Redux Toolkit E-Commerce Application (Assignment 12)

A React + TypeScript + Redux Toolkit e-commerce storefront integrating the [Fake Store API](https://fakestoreapi.com/) with normalized entities, memoized selectors, custom middleware, simulated authentication & protected routes, checkout, order history, persistent state, and automated Vitest tests.

## Quick Start

```bash
npm install
npm run dev
```

Run tests, production build, and linter:

```bash
npm test
npm run build
npm run lint
```

## Redux Toolkit Architecture Checklist

- **`configureStore()`** (`src/store/index.ts`): Combines `products`, `preferences`, `cart`, `auth`, and `orders` slices, attaches custom middleware, enables Redux DevTools, and hydrates initial state from `localStorage`.
- **`createSlice()`** (`src/store/slices/*.ts`):
  - `productsSlice.ts` — product entities and fetch status
  - `preferencesSlice.ts` — category, search, sort, rating, price cap, view mode, and API error simulation toggle
  - `cartSlice.ts` — bag items, quantities, promo code validation, and drawer visibility
  - `authSlice.ts` — simulated user authentication session
  - `ordersSlice.ts` — checkout submission and persisted order history
- **`createAsyncThunk()` & `extraReducers`**:
  - `fetchProducts` / `fetchProductById` (Fake Store REST API)
  - `loginUser` / `logoutUser` (simulated authentication with error handling)
  - `placeOrder` (simulated async checkout; `cartSlice` reacts to `placeOrder.fulfilled` in `extraReducers` to clear the cart)
- **`createEntityAdapter()`**:
  - `productsAdapter` in `src/store/slices/productsSlice.ts` normalizes product records by ID.
  - `ordersAdapter` in `src/store/slices/ordersSlice.ts` normalizes orders sorted newest-first.
- **Memoized Selectors (`createSelector`)** (`src/store/selectors.ts`):
  - `selectFilteredProducts`, `selectAvailableCategories`, `selectProductPriceBounds`, `selectRelatedProducts`
  - `selectCartTotals` (computes item count, subtotal, promo discount, 8% tax, and final price)
  - `selectUserOrders`
- **Custom Middleware**:
  - `analyticsMiddleware` (`src/store/middleware/analyticsMiddleware.ts`) — inspects dispatched actions and async lifecycle timing (`pending` / `fulfilled` / `rejected`), logs to console and feeds the in-app **RTK Inspector** drawer (`src/components/RTKInspectorDrawer.tsx`).
  - `persistenceMiddleware` (`src/store/middleware/persistenceMiddleware.ts`) — syncs cart, preferences, auth session, and orders to `localStorage` across browser refreshes.
- **Protected Routes & Simulated Auth** (`src/components/ProtectedRoute.tsx`, `src/pages/LoginPage.tsx`):
  - `/checkout`, `/orders`, and `/order-confirmation/:orderId` redirect unauthenticated users to `/login` and return them after login.
  - Demo accounts: `student@mercato.edu` / `password123` (or `fail@test.com` / `fail` to test rejected auth).
- **Promo Codes**:
  - `STUDENT10` (10% off any order), `WELCOME15` (15% off $50+), `SAVE20` (20% off $100+).
