'use client'

// Never statically prerender — Firebase Auth requires a real browser + env vars
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useAuth } from '../../../features/auth/hooks/useAuth.js'

/**
 * Login page — the only public route in the portal.
 * Authenticates via Google SSO (Firebase Auth).
 */
export default function LoginPage() {
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  async function handleGoogleLogin() {
    setLoading(true)
    setError(null)
    try {
      await login()
    } catch (err) {
      console.error('Login failed:', err)
      setError(err.message ?? 'Sign-in failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 rounded-lg border border-border bg-card p-10 shadow-sm w-full max-w-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg">
            G
          </div>
          <h1 className="text-2xl font-bold text-foreground">Gekko Internal</h1>
          <p className="text-sm text-muted-foreground">
            Sign in with your Gekko Google account
          </p>
        </div>

        {error && (
          <p className="w-full rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive text-center">
            {error}
          </p>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              Signing in…
            </>
          ) : (
            'Sign in with Google'
          )}
        </button>

        <p className="text-xs text-muted-foreground text-center">
          Access restricted to Gekko Digital team members.
        </p>
      </div>
    </main>
  )
}
