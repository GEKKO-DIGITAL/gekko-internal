import { initializeApp, getApps }                             from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { getFirestore }                                        from 'firebase/firestore'
import { getStorage }                                          from 'firebase/storage'

/**
 * Firebase is a client-only SDK.
 * We guard all initialization behind a browser check so Next.js build /
 * SSR never tries to call Firebase (which would throw auth/invalid-api-key
 * when NEXT_PUBLIC_FIREBASE_CONFIG isn't set in the build environment).
 *
 * On the server:  auth | db | storage  =  null
 * In the browser: they are real Firebase instances.
 *
 * All usage is inside 'use client' components, useEffect hooks, or event
 * handlers — none of which run on the server — so null is never reached.
 */
const isBrowser = typeof window !== 'undefined'

/** @type {import('firebase/auth').Auth | null} */
export let auth = null

/** @type {import('firebase/firestore').Firestore | null} */
export let db = null

/** @type {import('firebase/storage').FirebaseStorage | null} */
export let storage = null

if (isBrowser) {
  const firebaseConfig = (() => {
    try {
      const raw = process.env.NEXT_PUBLIC_FIREBASE_CONFIG
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })()

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
  auth    = getAuth(app)
  db      = getFirestore(app)
  storage = getStorage(app)
}

/**
 * Sign in with Google popup.
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export const signInWithGoogle = () => signInWithPopup(auth, new GoogleAuthProvider())

/**
 * Sign the current user out.
 * @returns {Promise<void>}
 */
export const signOutUser = () => signOut(auth)
