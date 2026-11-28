'use client'

// Never statically prerender — Firebase Auth requires a real browser + env vars
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signInWithGoogle } from '../../../lib/firebase.js'

/**
 * Sets the auth-token cookie that Next.js middleware reads for route protection.
 * Token max-age matches Firebase ID token expiry (1 hour).
 * @param {string} token
 */
function setAuthCookie(token) {
  document.cookie = `auth-token=${token}; path=/; max-age=3600; SameSite=Strict`
}

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleGoogleLogin() {
    setLoading(true)
    setError(null)
    try {
      const result = await signInWithGoogle()
      const token = await result.user.getIdToken()
      setAuthCookie(token)
      router.push('/dashboard')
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
          {loading ? 'Signing in…' : 'Sign in with Google'}
        </button>
      </div>
    </main>
  )
}
