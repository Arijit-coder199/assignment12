import type { Product } from '../types/ecommerce'

const BASE_URL = 'https://fakestoreapi.com'

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export async function fetchProductsFromApi(
  simulateFailure = false,
): Promise<Product[]> {
  if (simulateFailure) {
    await delay(450)
    throw new Error(
      'Simulated Fake Store API outage (503 Service Unavailable). Disable simulation or retry.',
    )
  }

  const response = await fetch(`${BASE_URL}/products`)
  if (!response.ok) {
    throw new Error(`Fake Store API returned HTTP ${response.status}`)
  }

  const data = (await response.json()) as unknown
  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format from Fake Store API')
  }

  return data as Product[]
}

export async function fetchProductByIdFromApi(
  id: number,
  simulateFailure = false,
): Promise<Product> {
  if (simulateFailure) {
    await delay(350)
    throw new Error(
      'Simulated Fake Store API outage while loading product details.',
    )
  }

  const response = await fetch(`${BASE_URL}/products/${id}`)
  if (!response.ok) {
    throw new Error(`Unable to fetch product #${id} (HTTP ${response.status})`)
  }

  const data = (await response.json()) as Product | null
  if (!data || typeof data.id !== 'number') {
    throw new Error(`Product #${id} was not found`)
  }

  return data
}
