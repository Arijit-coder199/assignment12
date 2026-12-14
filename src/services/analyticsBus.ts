import type { AnalyticsEntry } from '../types/ecommerce'

const MAX_ENTRIES = 80
let entries: AnalyticsEntry[] = []
const listeners = new Set<() => void>()

function emitChange(): void {
  listeners.forEach((listener) => listener())
}

export const analyticsBus = {
  record(entry: AnalyticsEntry): void {
    entries = [entry, ...entries].slice(0, MAX_ENTRIES)
    emitChange()
  },
  getSnapshot(): AnalyticsEntry[] {
    return entries
  },
  clear(): void {
    entries = []
    emitChange()
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
