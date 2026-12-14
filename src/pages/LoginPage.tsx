import { AlertCircle, KeyRound, Loader2, Lock } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { DEMO_ACCOUNTS } from '../constants/storeConfig'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectAuth } from '../store/selectors'
import { clearAuthError, loginUser } from '../store/slices/authSlice'

interface LocationState {
  from?: {
    pathname: string
  }
}

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, status, error } = useAppSelector(selectAuth)

  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email)
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password)

  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname || '/'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true })
    }
  }, [isAuthenticated, navigate, redirectTo])

  useEffect(() => {
    return () => {
      dispatch(clearAuthError())
    }
  }, [dispatch])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    dispatch(loginUser({ email, password }))
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-orange-400">
          <Lock className="h-5 w-5" />
        </div>

        <h1 className="mt-5 font-serif text-3xl text-stone-900">
          Sign in to Mercato
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Simulated async authentication with Redux Toolkit{' '}
          <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs">
            createAsyncThunk
          </code>{' '}
          to unlock checkout and order history.
        </p>

        {redirectTo !== '/' && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
            Authentication required to access{' '}
            <span className="font-mono">{redirectTo}</span>.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-stone-700"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-stone-700"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-60"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-stone-100 pt-5">
          <div className="text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
            Quick Demo Presets
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => {
                  setEmail(acct.email)
                  setPassword(acct.password)
                }}
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
              >
                {acct.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setEmail('fail@test.com')
                setPassword('fail')
              }}
              className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              Simulate Error (fail@test.com)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
