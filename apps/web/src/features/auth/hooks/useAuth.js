"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../stores/auth.store.js";
import { signInWithGoogle, signOutUser } from "../../../lib/firebase.js";
import { apiClient } from "../../../lib/api-client.js";

/**
 * Sets the auth-token cookie that Next.js proxy reads for route protection.
 * max-age=3600 matches Firebase ID token expiry (1 hour).
 * The portal layout's onIdTokenChanged keeps the cookie refreshed automatically.
 * @param {string} token
 */
function setAuthCookie(token) {
  document.cookie = `auth-token=${token}; path=/; max-age=3600; SameSite=Strict`;
}

/**
 * Clears the auth-token cookie, logging the user out of route protection.
 */
function clearAuthCookie() {
  document.cookie = "auth-token=; path=/; max-age=0; SameSite=Strict";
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
  const router = useRouter();
  const { user, features, isLoading, clearUser } = useAuthStore();

  const isSuperuser =
    typeof process !== "undefined" &&
    !!user?.uid &&
    user.uid === process.env.NEXT_PUBLIC_SUPERUSER_UID;

  /**
   * Initiates Google OAuth popup sign-in.
   * Verifies the user exists and is active in the employees collection BEFORE
   * setting the cookie or redirecting — blocks any Google account not registered
   * as a Gekko Digital employee.
   * @throws {Error} if the employee profile is missing or inactive
   */
  async function login() {
    const result = await signInWithGoogle();
    const token = await result.user.getIdToken();

    // Gate: confirm the user has an active employee profile
    try {
      await apiClient.get(`/api/employees/${result.user.uid}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      // Sign them back out of Firebase immediately — they should not stay authenticated
      await signOutUser();
      const code = err.response?.data?.error?.code;
      if (code === "NO_PROFILE") {
        throw new Error(
          "Access denied. Your account is not registered as a Gekko Digital employee.",
        );
      }
      if (code === "INACTIVE") {
        throw new Error(
          "Your account has been deactivated. Contact your administrator.",
        );
      }
      throw new Error("Access denied. Please contact your administrator.");
    }

    setAuthCookie(token);
    router.push("/dashboard");
  }

  /**
   * Signs the user out of Firebase, clears the cookie and the Zustand store,
   * then redirects to the login page.
   */
  async function logout() {
    await signOutUser();
    clearAuthCookie();
    clearUser();
    router.push("/login");
  }

  return { user, features, isSuperuser, isLoading, login, logout };
}
