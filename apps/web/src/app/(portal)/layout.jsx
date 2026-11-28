'use client'

// All portal routes are authenticated — never statically prerender
export const dynamic = 'force-dynamic'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { onIdTokenChanged } from 'firebase/auth'
import { auth } from '../../lib/firebase.js'
import { useAuthStore } from '../../stores/auth.store.js'
import { apiClient } from '../../lib/api-client.js'
import { AppSidebar } from '../../features/dashboard/components/AppSidebar.jsx'
import { TopNav } from '../../features/dashboard/components/TopNav.jsx'
import { ManageAccessModal } from '../../features/auth/components/ManageAccessModal.jsx'

/**
 * Sets or clears the auth-token cookie that Next.js proxy reads for route protection.
 * Token max-age matches Firebase ID token expiry (1 hour).
 * @param {string | null} token
 */
function syncAuthCookie(token) {
  if (token) {
    document.cookie = `auth-token=${token}; path=/; max-age=3600; SameSite=Strict`
  } else {
    document.cookie = 'auth-token=; path=/; max-age=0; SameSite=Strict'
  }
}

/**
 * Portal shell layout — wraps all authenticated routes.
 *
 * Responsibilities:
 * - Listens for Firebase token changes (auto-refresh every hour via onIdTokenChanged)
 * - Keeps the auth-token cookie in sync with the current token
 * - Loads employee profile + feature array from /api/employees/:uid
 * - Renders AppSidebar + TopNav + ManageAccessModal around page content
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export default function PortalLayout({ children }) {
  const router = useRouter()
  const { setUser, clearUser, isLoading } = useAuthStore()

  useEffect(() => {
    // onIdTokenChanged fires on sign-in AND whenever Firebase auto-refreshes (every ~hour)
    // This keeps the cookie valid long-term without user action
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        syncAuthCookie(null)
        clearUser()
        router.push('/login')
        return
      }

      try {
        const token = await firebaseUser.getIdToken()
        syncAuthCookie(token)

        // Load employee profile + features array from API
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
      <AppSidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>

      {/* Global modals — rendered at portal shell level */}
      <ManageAccessModal />
    </div>
  )
}
