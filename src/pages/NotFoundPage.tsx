import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="font-mono text-sm font-semibold text-orange-700">404</div>
      <h1 className="mt-2 font-serif text-4xl text-stone-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        The route you visited does not exist in this storefront.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Storefront
      </Link>
    </div>
  )
}
