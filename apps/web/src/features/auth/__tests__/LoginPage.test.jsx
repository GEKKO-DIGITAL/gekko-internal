import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

// --- Mocks ---
const mockLogin = vi.fn()
vi.mock('../hooks/useAuth.js', () => ({
  useAuth: () => ({ login: mockLogin }),
}))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

import LoginPage from '../../../app/(auth)/login/page.jsx'

beforeEach(() => vi.clearAllMocks())

describe('LoginPage', () => {
  it('renders sign-in button', () => {
    render(<LoginPage />)
    expect(screen.getByText('Sign in with Google')).toBeInTheDocument()
  })

  it('renders Gekko Internal heading', () => {
    render(<LoginPage />)
    expect(screen.getByText('Gekko Internal')).toBeInTheDocument()
  })

  it('shows loading state while signing in', async () => {
    // login() is a promise that never resolves (stays pending)
    mockLogin.mockReturnValue(new Promise(() => {}))

    render(<LoginPage />)
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText('Signing in…')).toBeInTheDocument()
    })
  })

  it('shows error message on login failure', async () => {
    mockLogin.mockRejectedValue(new Error('auth/popup-closed-by-user'))

    render(<LoginPage />)
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText(/auth\/popup-closed-by-user/i)).toBeInTheDocument()
    })
  })

  it('button is disabled while loading', async () => {
    mockLogin.mockReturnValue(new Promise(() => {}))

    render(<LoginPage />)
    const btn = screen.getByRole('button', { name: /sign in/i })
    fireEvent.click(btn)

    await waitFor(() => {
      expect(btn).toBeDisabled()
    })
  })
})
