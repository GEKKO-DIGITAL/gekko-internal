'use client'

// All portal routes are authenticated — never statically prerender
export const dynamic = 'force-dynamic'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { onIdTokenChanged } from 'firebase/auth'
import { auth } from '../../lib/firebase.js'
import { useAuthStore } from '../../stores/auth.store.js'
import { apiClient } from '../../lib/api-client.js'

/**
 * Sets or clears the auth-token cookie that Next.js middleware reads.
 * @param {string|null} token
 */
function syncAuthCookie(token) {
  if (token) {
    document.cookie = `auth-token=${token}; path=/; max-age=3600; SameSite=Strict`
  } else {
    document.cookie = 'auth-token=; path=/; max-age=0; SameSite=Strict'
  }
}

export default function PortalLayout({ children }) {
  const router = useRouter()
  const { setUser, clearUser, isLoading } = useAuthStore()

  useEffect(() => {
    // onIdTokenChanged fires on sign-in AND whenever Firebase auto-refreshes the token (every hour)
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        syncAuthCookie(null)
        clearUser()
        router.push('/login')
        return
      }

      try {
        // Keep cookie in sync with current token
        const token = await firebaseUser.getIdToken()
        syncAuthCookie(token)

        // Load employee profile + feature array from API
        const { data } = await apiClient.get(`/api/employees/${firebaseUser.uid}`)
        setUser(firebaseUser, data.data?.features ?? [])
      } catch (err) {
        console.error('[Portal] Auth error:', err)
        syncAuthCookie(null)
        clearUser()
        router.push('/login')
      }
    })

    return () => unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar — implement AppSidebar component in features/dashboard/components */}
      <aside className="w-64 shrink-0 border-r border-border bg-card" />
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  )
}
