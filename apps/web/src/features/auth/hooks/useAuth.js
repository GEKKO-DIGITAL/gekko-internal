'use client'

import { useRouter } from 'next/navigation'
import { useAuthStore } from '../../../stores/auth.store.js'
import { signInWithGoogle, signOutUser } from '../../../lib/firebase.js'

/**
 * Sets the auth-token cookie that Next.js proxy reads for route protection.
 * max-age=3600 matches Firebase ID token expiry (1 hour).
 * The portal layout's onIdTokenChanged keeps the cookie refreshed automatically.
 * @param {string} token
 */
function setAuthCookie(token) {
  document.cookie = `auth-token=${token}; path=/; max-age=3600; SameSite=Strict`
}

/**
 * Clears the auth-token cookie, logging the user out of route protection.
 */
function clearAuthCookie() {
  document.cookie = 'auth-token=; path=/; max-age=0; SameSite=Strict'
}

/**
 * Core auth hook. Wraps login/logout around the Zustand auth store.
 *
 * Usage:
 *   const { user, features, isLoading, login, logout } = useAuth()
 *
 * @returns {{
 *   user: import('firebase/auth').User | null,
 *   features: string[],
 *   isSuperuser: boolean,
 *   isLoading: boolean,
 *   login: () => Promise<void>,
 *   logout: () => Promise<void>,
 * }}
 */
export function useAuth() {
  const router = useRouter()
  const { user, features, isLoading, clearUser } = useAuthStore()

  const isSuperuser =
    typeof process !== 'undefined' &&
    !!user?.uid &&
    user.uid === process.env.NEXT_PUBLIC_SUPERUSER_UID

  /**
   * Initiates Google OAuth popup sign-in.
   * On success: sets auth-token cookie and redirects to /dashboard.
   * The portal layout's onIdTokenChanged then loads the employee profile + features.
   */
  async function login() {
    const result = await signInWithGoogle()
    // getIdToken() ensures the token is fresh before we store it in the cookie
    const token = await result.user.getIdToken()
    setAuthCookie(token)
    router.push('/dashboard')
  }

  /**
   * Signs the user out of Firebase, clears the cookie and the Zustand store,
   * then redirects to the login page.
   */
  async function logout() {
    await signOutUser()
    clearAuthCookie()
    clearUser()
    router.push('/login')
  }

  return { user, features, isSuperuser, isLoading, login, logout }
}
