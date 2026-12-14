import type { Middleware } from '@reduxjs/toolkit'
import type { AnalyticsCategory, AnalyticsEntry } from '../../types/ecommerce'
import { analyticsBus } from '../../services/analyticsBus'

interface FluxActionLike {
  type: string
  payload?: unknown
  error?: { message?: string }
  meta?: {
    requestId?: string
    requestStatus?: 'pending' | 'fulfilled' | 'rejected'
    arg?: unknown
  }
}

function isActionLike(value: unknown): value is FluxActionLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof (value as { type?: unknown }).type === 'string'
  )
}

function summarizeAction(action: FluxActionLike): string {
  const { type, payload, error, meta } = action

  if (type.endsWith('/pending')) {
    return `Started async request (${meta?.requestId?.slice(0, 6) ?? 'id'})`
  }
  if (type.endsWith('/fulfilled')) {
    if (Array.isArray(payload)) {
      return `Received ${payload.length} items`
    }
    if (payload && typeof payload === 'object' && 'id' in payload) {
      return `Entity #${String((payload as { id: unknown }).id)} synced`
    }
    if (payload && typeof payload === 'object' && 'user' in payload) {
      const user = (payload as { user?: { email?: string } }).user
      return `Authenticated ${user?.email ?? 'session'}`
    }
    return 'Async request succeeded'
  }
  if (type.endsWith('/rejected')) {
    if (typeof payload === 'string') return payload
    return error?.message ?? 'Async request failed'
  }
  if (type === 'cart/addToCart' && payload && typeof payload === 'object') {
    const p = payload as { product?: { title?: string }; quantity?: number }
    return `Added ${p.quantity ?? 1}x ${p.product?.title?.slice(0, 32) ?? 'item'}`
  }
  if (type === 'cart/applyPromoCode') {
    return `Applied code "${String(payload ?? '')}"`
  }
  if (type === 'preferences/setSelectedCategory') {
    return `Category → ${String(payload)}`
  }
  if (type === 'preferences/setSortBy') {
    return `Sort → ${String(payload)}`
  }
  if (type === 'preferences/setSearchQuery') {
    return payload ? `Search → "${String(payload)}"` : 'Search cleared'
  }
  if (payload !== undefined && typeof payload !== 'object') {
    return `Payload: ${String(payload)}`
  }
  return 'State updated'
}

export function createAnalyticsMiddleware(
  enableConsoleLog = true,
): Middleware {
  const pendingTimers = new Map<string, number>()

  return () => (next) => (action) => {
    if (!isActionLike(action)) {
      return next(action)
    }

    const requestId = action.meta?.requestId
    let category: AnalyticsCategory = 'sync'
    let durationMs: number | undefined

    if (action.type.endsWith('/pending')) {
      category = 'async-pending'
      if (requestId) {
        pendingTimers.set(requestId, performance.now())
      }
    } else if (action.type.endsWith('/fulfilled')) {
      category = 'async-fulfilled'
      if (requestId && pendingTimers.has(requestId)) {
        durationMs = Math.round(
          performance.now() - (pendingTimers.get(requestId) ?? 0),
        )
        pendingTimers.delete(requestId)
      }
    } else if (action.type.endsWith('/rejected')) {
      category = 'async-rejected'
      if (requestId && pendingTimers.has(requestId)) {
        durationMs = Math.round(
          performance.now() - (pendingTimers.get(requestId) ?? 0),
        )
        pendingTimers.delete(requestId)
      }
    }

    const result = next(action)

    const entry: AnalyticsEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      actionType: action.type,
      category,
      durationMs,
      summary: summarizeAction(action),
    }

    analyticsBus.record(entry)

    if (enableConsoleLog && import.meta.env.MODE !== 'test') {
      const timingSuffix =
        typeof durationMs === 'number' ? ` (${durationMs}ms)` : ''
      console.info(`[RTK Analytics] ${action.type}${timingSuffix}`, {
        category,
        summary: entry.summary,
      })
    }

    return result
  }
}

export const analyticsMiddleware = createAnalyticsMiddleware()
