import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../App'
import { OFFLINE_FALLBACK_PRODUCTS } from '../constants/storeConfig'
import { analyticsBus } from '../services/analyticsBus'
import { createAppStore, type RootState } from '../store'

function renderApp(initialEntries: string[] = ['/'], preloadedState?: Partial<RootState>) {
  const store = createAppStore(preloadedState)
  const utils = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  )
  return { store, ...utils }
}

describe('E-Commerce App integration flows', () => {
  beforeEach(() => {
    analyticsBus.clear()
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('displays loading state, handles API failure with retry, and supports search empty state', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network offline'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(OFFLINE_FALLBACK_PRODUCTS), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )

    renderApp(['/'])

    // Loading state first, then API error alert appears
    expect(screen.getByLabelText(/loading products/i)).toBeInTheDocument()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Network offline/i,
    )

    // Retry succeeds
    await user.click(screen.getByRole('button', { name: /Retry API Request/i }))

    expect(
      await screen.findByText(/Fjallraven - Foldsack No. 1 Backpack/i),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)

    // Empty search results state and reset
    const searchInput = screen.getByLabelText(/Search products/i)
    await user.type(searchInput, 'nonexistent-xyz-item')

    expect(
      await screen.findByText(/No matching products found/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Reset All Filters/i }))
    expect(
      screen.getByText(/Fjallraven - Foldsack No. 1 Backpack/i),
    ).toBeInTheDocument()
  })

  it('adds item to cart, updates quantity, applies promo discount, and computes totals', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(OFFLINE_FALLBACK_PRODUCTS), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    renderApp(['/'])

    const addBackpackBtn = await screen.findByRole('button', {
      name: /Add Fjallraven - Foldsack No. 1 Backpack/i,
    })
    await user.click(addBackpackBtn)

    // Open cart drawer -> go to full cart page
    await user.click(screen.getByRole('button', { name: /Open shopping cart/i }))
    await user.click(screen.getByRole('link', { name: /View Full Cart/i }))

    expect(
      await screen.findByRole('heading', { name: /Shopping Cart/i }),
    ).toBeInTheDocument()

    // Increase quantity to 2 (2 * 109.95 = 219.90)
    await user.click(
      screen.getByRole('button', { name: /Increase quantity for Fjallraven/i }),
    )
    expect(screen.getAllByText('$219.90').length).toBeGreaterThanOrEqual(2)

    // Apply STUDENT10 promo code (10% off 219.90 = 21.99 -> taxable 197.91 -> tax 15.83 -> total 213.74)
    await user.click(screen.getByRole('button', { name: 'STUDENT10' }))
    expect(screen.getByText(/STUDENT10 applied \(10% off\)/i)).toBeInTheDocument()
    expect(screen.getByText('-$21.99')).toBeInTheDocument()
    expect(screen.getByText('$15.83')).toBeInTheDocument()
    expect(screen.getByText('$213.74')).toBeInTheDocument()
  })

  it('protects checkout route, redirects through login, places order, and shows confirmation', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(OFFLINE_FALLBACK_PRODUCTS), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    // Visit protected /checkout with an item already in cart while unauthenticated
    renderApp(['/checkout'], {
      cart: {
        items: [
          {
            productId: 1,
            title: OFFLINE_FALLBACK_PRODUCTS[0].title,
            price: 100,
            image: OFFLINE_FALLBACK_PRODUCTS[0].image,
            category: "men's clothing",
            quantity: 1,
          },
        ],
        promoCode: null,
        promoError: null,
        isDrawerOpen: false,
      },
    })

    // Should redirect to /login with notice
    expect(
      await screen.findByRole('heading', { name: /Sign in to Mercato/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Authentication required/i)).toBeInTheDocument()

    // Sign in with pre-filled demo student credentials
    await user.click(screen.getByRole('button', { name: /Sign In/i }))

    // Redirects back to /checkout automatically
    expect(
      await screen.findByRole('heading', { name: /^Checkout$/i }),
    ).toBeInTheDocument()

    // Submit checkout order
    await user.click(screen.getByRole('button', { name: /Place Order/i }))

    // Navigates to order confirmation receipt
    await waitFor(
      () => {
        expect(
          screen.getByRole('heading', { name: /Thank you for your order!/i }),
        ).toBeInTheDocument()
      },
      { timeout: 3000 },
    )

    // Navigate to order history and verify order appears
    await user.click(screen.getByRole('link', { name: /View Order History/i }))
    expect(
      await screen.findByRole('heading', { name: /Order History/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/ORD-/i)).toBeInTheDocument()
  })
})
