'use client'

import { useEffect } from 'react'
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '../../../lib/firebase.js'
import { useAuthStore } from '../../../stores/auth.store.js'
import { useNotificationsStore } from '../../../stores/notifications.store.js'
import { apiClient } from '../../../lib/api-client.js'

/**
 * Subscribes to the current user's notifications via Firestore onSnapshot.
 * This is the ONE place the frontend reads Firestore directly (per TDD §17).
 *
 * Updates the notifications Zustand store in real time.
 * Returns helpers to mark notifications as read.
 *
 * @returns {{
 *   notifications: Array,
 *   unreadCount: number,
 *   markRead: (id: string) => Promise<void>,
 *   markAllRead: () => Promise<void>,
 * }}
 */
export function useNotifications() {
  const { user }                                   = useAuthStore()
  const { notifications, unreadCount, setNotifications, markRead: markReadLocal } =
    useNotificationsStore()

  useEffect(() => {
    // Only subscribe once Firebase is initialized in browser and user is loaded
    if (!db || !user?.uid) return

    const q = query(
      collection(db, 'notifications', user.uid, 'items'),
      orderBy('createdAt', 'desc'),
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      setNotifications(items)
    })

    return () => unsubscribe()
  }, [user?.uid]) // re-subscribe if user changes

  /**
   * Marks a single notification as read (optimistic + API call).
   * @param {string} id
   */
  async function markRead(id) {
    markReadLocal(id) // optimistic
    try {
      await apiClient.patch(`/api/notifications/${id}/read`)
    } catch (err) {
      console.error('[Notifications] markRead failed:', err)
    }
  }

  /**
   * Marks all notifications as read.
   */
  async function markAllRead() {
    // Optimistic: mark all locally
    const updatedAll = notifications.map((n) => ({ ...n, read: true }))
    setNotifications(updatedAll)
    try {
      await apiClient.patch('/api/notifications/read-all')
    } catch (err) {
      console.error('[Notifications] markAllRead failed:', err)
    }
  }

  return { notifications, unreadCount, markRead, markAllRead }
}
