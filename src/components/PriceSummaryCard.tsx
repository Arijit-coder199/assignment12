import { Tag, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { PROMO_CODES } from '../constants/storeConfig'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectCartTotals, selectPromoError } from '../store/selectors'
import { applyPromoCode, removePromoCode } from '../store/slices/cartSlice'
import { formatCurrency } from '../utils/formatters'

interface PriceSummaryCardProps {
  allowPromoEdit?: boolean
  actionSlot?: React.ReactNode
}

export function PriceSummaryCard({
  allowPromoEdit = true,
  actionSlot,
}: PriceSummaryCardProps) {
  const dispatch = useAppDispatch()
  const totals = useAppSelector(selectCartTotals)
  const promoError = useAppSelector(selectPromoError)
  const [codeInput, setCodeInput] = useState('')

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault()
    dispatch(applyPromoCode(codeInput))
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
      <h2 className="text-lg font-semibold text-stone-900">Order Summary</h2>

      {allowPromoEdit && (
        <div className="mt-4 border-b border-stone-100 pb-4">
          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Promo code (e.g. STUDENT10)"
                aria-label="Promo code"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100"
            >
              Apply
            </button>
          </form>

          {promoError && (
            <p className="mt-2 text-xs font-medium text-red-600">
              {promoError}
            </p>
          )}

          {totals.appliedPromo && (
            <div className="mt-2.5 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
              <span>{totals.promoStatusMessage}</span>
              <button
                type="button"
                onClick={() => {
                  dispatch(removePromoCode())
                  setCodeInput('')
                }}
                aria-label="Remove promo code"
                className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {PROMO_CODES.map((rule) => (
              <button
                key={rule.code}
                type="button"
                onClick={() => {
                  setCodeInput(rule.code)
                  dispatch(applyPromoCode(rule.code))
                }}
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  totals.appliedPromo?.code === rule.code
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300 hover:bg-stone-100'
                }`}
                title={rule.description}
              >
                {rule.code}
              </button>
            ))}
          </div>
        </div>
      )}

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-stone-600">
          <dt>Subtotal ({totals.itemCount} items)</dt>
          <dd className="font-medium text-stone-900">
            {formatCurrency(totals.subtotal)}
          </dd>
        </div>

        <div className="flex items-center justify-between text-stone-600">
          <dt>
            Discount
            {totals.appliedPromo && totals.promoValidForSubtotal
              ? ` (${totals.appliedPromo.code})`
              : ''}
          </dt>
          <dd
            className={`font-medium ${
              totals.discount > 0 ? 'text-emerald-700' : 'text-stone-500'
            }`}
          >
            {totals.discount > 0 ? `-${formatCurrency(totals.discount)}` : '$0.00'}
          </dd>
        </div>

        <div className="flex items-center justify-between text-stone-600">
          <dt>Estimated Tax ({Math.round(totals.taxRate * 100)}%)</dt>
          <dd className="font-medium text-stone-900">
            {formatCurrency(totals.tax)}
          </dd>
        </div>

        <div className="flex items-center justify-between text-stone-600">
          <dt>Shipping</dt>
          <dd className="font-medium text-emerald-700">Free</dd>
        </div>

        <div className="flex items-center justify-between border-t border-stone-200 pt-3 text-base font-bold text-stone-900">
          <dt>Final Price</dt>
          <dd>{formatCurrency(totals.total)}</dd>
        </div>
      </dl>

      {actionSlot && <div className="mt-5">{actionSlot}</div>}
    </div>
  )
}
