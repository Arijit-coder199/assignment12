import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { DEMO_ACCOUNTS } from '../../constants/storeConfig'
import { delay } from '../../services/fakeStoreApi'
import type { RequestStatus, User } from '../../types/ecommerce'

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  status: RequestStatus
  error: string | null
  lastLoginAt: string | null
}

export const initialAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  status: 'idle',
  error: null,
  lastLoginAt: null,
}

export interface LoginCredentials {
  email: string
  password: string
  delayMs?: number
}

function buildDisplayName(email: string): string {
  const localPart = email.split('@')[0] || 'Shopper'
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const loginUser = createAsyncThunk<
  { user: User; token: string },
  LoginCredentials,
  { rejectValue: string }
>('auth/loginUser', async ({ email, password, delayMs = 550 }, { rejectWithValue }) => {
  await delay(delayMs)

  const trimmedEmail = email.trim().toLowerCase()
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return rejectWithValue('Please enter a valid email address.')
  }

  if (password.trim().length < 4) {
    return rejectWithValue('Password must be at least 4 characters long.')
  }

  if (trimmedEmail === 'fail@test.com' || password === 'fail') {
    return rejectWithValue(
      'Invalid credentials. Simulated authentication failure (401 Unauthorized).',
    )
  }

  const demoMatch = DEMO_ACCOUNTS.find((acct) => acct.email === trimmedEmail)
  const user: User = demoMatch
    ? {
        id: `usr_${demoMatch.email}`,
        name: demoMatch.name,
        email: demoMatch.email,
        role: demoMatch.role,
      }
    : {
        id: `usr_${trimmedEmail}`,
        name: buildDisplayName(trimmedEmail),
        email: trimmedEmail,
        role: trimmedEmail.endsWith('.edu') ? 'student' : 'customer',
      }

  const token = `demo-jwt-${btoa(`${user.id}:${Date.now()}`).slice(0, 20)}`
  return { user, token }
})

export const logoutUser = createAsyncThunk<void, { delayMs?: number } | void>(
  'auth/logoutUser',
  async (arg) => {
    await delay(arg?.delayMs ?? 200)
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    clearAuthError(state) {
      state.error = null
      if (state.status === 'failed') {
        state.status = 'idle'
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.token = action.payload.token
        state.isAuthenticated = true
        state.status = 'succeeded'
        state.error = null
        state.lastLoginAt = new Date().toISOString()
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          action.payload ?? action.error.message ?? 'Authentication failed'
      })
      .addCase(logoutUser.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.isAuthenticated = false
        state.status = 'idle'
        state.error = null
      })
  },
})

export const { clearAuthError } = authSlice.actions

export default authSlice.reducer
