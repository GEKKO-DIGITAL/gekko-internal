import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

// --- Mocks ---
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }))

const mockSignInWithGoogle = vi.fn()
const mockSignOutUser      = vi.fn()
vi.mock('../../../lib/firebase.js', () => ({
  signInWithGoogle: mockSignInWithGoogle,
  signOutUser:      mockSignOutUser,
  auth:             null,
}))

// Mock Zustand auth store
const mockClearUser = vi.fn()
vi.mock('../../../stores/auth.store.js', () => ({
  useAuthStore: vi.fn((selector) =>
    selector({
      user:      { uid: 'u1', displayName: 'Jane', email: 'jane@test.com' },
      features:  ['dashboard.view'],
      isLoading: false,
      clearUser: mockClearUser,
    }),
  ),
}))

import { useAuth } from '../hooks/useAuth.js'

beforeEach(() => {
  vi.clearAllMocks()
  // Reset document.cookie for each test
  Object.defineProperty(document, 'cookie', {
    writable:     true,
    configurable: true,
    value:        '',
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
      user: { getIdToken: vi.fn().mockResolvedValue(fakeToken) },
    })

    const { result } = renderHook(() => useAuth())
    await act(async () => { await result.current.login() })

    expect(mockSignInWithGoogle).toHaveBeenCalledOnce()
    expect(document.cookie).toContain(`auth-token=${fakeToken}`)
    expect(mockPush).toHaveBeenCalledWith('/dashboard')
  })

  it('login() throws if signInWithGoogle rejects', async () => {
    mockSignInWithGoogle.mockRejectedValue(new Error('popup-closed'))

    const { result } = renderHook(() => useAuth())
    await expect(act(async () => { await result.current.login() })).rejects.toThrow('popup-closed')
  })

  it('logout() calls signOutUser, clears cookie, clears store, pushes to /login', async () => {
    mockSignOutUser.mockResolvedValue(undefined)

    const { result } = renderHook(() => useAuth())
    await act(async () => { await result.current.logout() })

    expect(mockSignOutUser).toHaveBeenCalledOnce()
    expect(document.cookie).toContain('max-age=0')
    expect(mockClearUser).toHaveBeenCalledOnce()
    expect(mockPush).toHaveBeenCalledWith('/login')
  })
})
