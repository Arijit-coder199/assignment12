export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white/80">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-stone-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <span className="font-serif text-base text-stone-900">Mercato</span>
          <span className="mx-2 text-stone-300">•</span>
          <span>
            College Assignment 12 — Redux Toolkit E-Commerce Application
          </span>
        </div>

        <div className="flex flex-wrap gap-2 font-mono text-[11px] text-stone-600">
          <span className="rounded bg-stone-100 px-2 py-0.5">
            configureStore()
          </span>
          <span className="rounded bg-stone-100 px-2 py-0.5">
            createEntityAdapter()
          </span>
          <span className="rounded bg-stone-100 px-2 py-0.5">
            createAsyncThunk()
          </span>
          <span className="rounded bg-stone-100 px-2 py-0.5">
            createSelector()
          </span>
          <span className="rounded bg-stone-100 px-2 py-0.5">
            Custom Middleware
          </span>
        </div>
      </div>
    </footer>
  )
}
