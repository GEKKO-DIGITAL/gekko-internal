'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../lib/firebase.js'
import { useAuthStore } from '../../stores/auth.store.js'
import { apiClient } from '../../lib/api-client.js'

export default function PortalLayout({ children }) {
  const router = useRouter()
  const { setUser, clearUser, isLoading } = useAuthStore()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        clearUser()
        router.push('/login')
        return
      }
      try {
        const { data } = await apiClient.get('/api/employees/' + firebaseUser.uid)
        setUser(firebaseUser, data.data.features ?? [])
      } catch {
        clearUser()
        router.push('/login')
      }
    })
    return () => unsubscribe()
  }, [])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar placeholder — implement in components */}
      <aside className="w-64 border-r border-border bg-card shrink-0" />
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
