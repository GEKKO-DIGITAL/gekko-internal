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
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument()
  })

  it('renders the welcome heading', () => {
    render(<LoginPage />)
    expect(screen.getByRole('heading', { name: 'Welcome back, Gekko.' })).toBeInTheDocument()
  })

  it('shows loading state while signing in', async () => {
    // login() is a promise that never resolves (stays pending)
    mockLogin.mockReturnValue(new Promise(() => {}))

    render(<LoginPage />)
    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }))

    await waitFor(() => {
      expect(screen.getByText('Signing you in…')).toBeInTheDocument()
    })
  })

  it('shows error message on login failure', async () => {
    mockLogin.mockRejectedValue(new Error('Network error'))

    render(<LoginPage />)
    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }))

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument()
    })
  })

  it('shows no error when the user closes the popup', async () => {
    mockLogin.mockRejectedValue(
      Object.assign(new Error('closed'), { code: 'auth/popup-closed-by-user' })
    )

    render(<LoginPage />)
    const btn = screen.getByRole('button', { name: /continue with google/i })
    fireEvent.click(btn)

    await waitFor(() => expect(btn).not.toBeDisabled())
    expect(screen.queryByText('closed')).not.toBeInTheDocument()
  })

  it('button is disabled while loading', async () => {
    mockLogin.mockReturnValue(new Promise(() => {}))

    render(<LoginPage />)
    const btn = screen.getByRole('button', { name: /continue with google/i })
    fireEvent.click(btn)

    await waitFor(() => {
      expect(btn).toBeDisabled()
    })
  })
})
