import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

// --- Mocks ---
const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }))

// vi.mock factories are hoisted above imports, so their mocks must be hoisted too
const { mockSignInWithGoogle, mockSignOutUser } = vi.hoisted(() => ({
  mockSignInWithGoogle: vi.fn(),
  mockSignOutUser: vi.fn(),
}))
vi.mock('../../../lib/firebase.js', () => ({
  signInWithGoogle: mockSignInWithGoogle,
  signOutUser: mockSignOutUser,
  auth: null,
}))

// Mock Zustand auth store
const { mockClearUser } = vi.hoisted(() => ({ mockClearUser: vi.fn() }))
vi.mock('../../../stores/auth.store.js', () => ({
  useAuthStore: vi.fn((selector) => {
    const state = {
      user: { uid: 'u1', displayName: 'Jane', email: 'jane@test.com' },
      features: ['dashboard.view'],
      isLoading: false,
      clearUser: mockClearUser,
    }
    // useAuth() reads the whole store (no selector)
    return selector ? selector(state) : state
  }),
}))

// login() checks the employee profile through the API before setting the cookie
const { mockApiGet } = vi.hoisted(() => ({ mockApiGet: vi.fn() }))
vi.mock('../../../lib/api-client.js', () => ({ apiClient: { get: mockApiGet } }))

import { useAuth } from '../hooks/useAuth.js'

beforeEach(() => {
  vi.clearAllMocks()
  // Reset document.cookie for each test
  Object.defineProperty(document, 'cookie', {
    writable: true,
    configurable: true,
    value: '',
  })
})

describe('useAuth', () => {
  it('exposes user, features, isLoading from auth store', () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.user?.uid).toBe('u1')
    expect(result.current.features).toContain('dashboard.view')
    expect(result.current.isLoading).toBe(false)
  })

  it('login() calls signInWithGoogle, sets cookie, pushes to /dashboard', async () => {
    const fakeToken = 'firebase-id-token-abc'
    mockSignInWithGoogle.mockResolvedValue({
      user: { uid: 'u1', getIdToken: vi.fn().mockResolvedValue(fakeToken) },
    })

    mockApiGet.mockResolvedValue({ data: {} })

    const { result } = renderHook(() => useAuth())
    await act(async () => {
      await result.current.login()
    })

    expect(mockSignInWithGoogle).toHaveBeenCalledOnce()
    expect(mockApiGet).toHaveBeenCalledWith('/api/employees/u1', expect.anything())
    expect(document.cookie).toContain(`auth-token=${fakeToken}`)
    expect(mockPush).toHaveBeenCalledWith('/dashboard')
  })

  it('login() throws if signInWithGoogle rejects', async () => {
    mockSignInWithGoogle.mockRejectedValue(new Error('popup-closed'))

    const { result } = renderHook(() => useAuth())
    await expect(
      act(async () => {
        await result.current.login()
      })
    ).rejects.toThrow('popup-closed')
  })

  it('logout() calls signOutUser, clears cookie, clears store, pushes to /login', async () => {
    mockSignOutUser.mockResolvedValue(undefined)

    const { result } = renderHook(() => useAuth())
    await act(async () => {
      await result.current.logout()
    })

    expect(mockSignOutUser).toHaveBeenCalledOnce()
    expect(document.cookie).toContain('max-age=0')
    expect(mockClearUser).toHaveBeenCalledOnce()
    expect(mockPush).toHaveBeenCalledWith('/login')
  })
})
