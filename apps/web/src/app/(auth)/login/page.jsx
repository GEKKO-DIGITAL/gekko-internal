'use client'

import { signInWithGoogle } from '../../../lib/firebase.js'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()

  async function handleGoogleLogin() {
    try {
      await signInWithGoogle()
      router.push('/dashboard')
    } catch (err) {
      console.error('Login failed:', err)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 p-8 rounded-lg border border-border shadow-sm">
        <h1 className="text-2xl font-bold">Gekko Internal</h1>
        <p className="text-muted-foreground text-sm">Sign in with your Gekko Google account</p>
        <button
          onClick={handleGoogleLogin}
          className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
        >
          Sign in with Google
        </button>
      </div>
    </main>
  )
}
