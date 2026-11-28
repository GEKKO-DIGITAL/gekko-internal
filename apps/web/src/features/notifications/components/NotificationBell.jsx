'use client'

import { useRouter } from 'next/navigation'
import { Bell } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications.js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu.jsx'
import { Badge } from '../../../components/ui/badge.jsx'
import { cn } from '../../../lib/utils.js'

/**
 * Formats a Firestore Timestamp (or JS Date) to a human-readable relative string.
 * @param {import('firebase/firestore').Timestamp | Date | null} ts
 * @returns {string}
 */
function relativeTime(ts) {
  if (!ts) return ''
  const date = ts?.toDate ? ts.toDate() : ts
  const diff = Date.now() - date.getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

/**
 * Derives the target URL for a notification based on its relatedType + relatedId.
 * @param {{ relatedType: string | null, relatedId: string | null }} notif
 * @returns {string | null}
 */
function getNotificationHref(notif) {
  const { relatedType, relatedId } = notif
  if (!relatedType || !relatedId) return null
  const map = {
    project:  `/projects/${relatedId}`,
    lead:     `/leads`,
    employee: `/employees/${relatedId}`,
    invoice:  `/finance`,
  }
  return map[relatedType] ?? null
}

/**
 * Notification bell icon with real-time unread badge.
 * Clicking the bell opens a dropdown list of recent notifications.
 * Uses Firestore onSnapshot — the only direct Firestore read in the frontend.
 */
export function NotificationBell() {
  const router = useRouter()
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()

  async function handleClick(notif) {
    if (!notif.read) await markRead(notif.id)
    const href = getNotificationHref(notif)
    if (href) router.push(href)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[10px]"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs font-normal text-muted-foreground hover:text-foreground transition-colors"
            >
              Mark all read
            </button>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {notifications.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No notifications yet
          </div>
        ) : (
          notifications.slice(0, 10).map((notif) => (
            <DropdownMenuItem
              key={notif.id}
              onClick={() => handleClick(notif)}
              className={cn(
                'flex flex-col items-start gap-0.5 py-2.5 px-3 cursor-pointer',
                !notif.read && 'bg-primary/5',
              )}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <span className={cn('text-xs font-medium', !notif.read && 'text-foreground')}>
                  {notif.title}
                </span>
                {!notif.read && (
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                )}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{notif.body}</p>
              <span className="text-[10px] text-muted-foreground/70">
                {relativeTime(notif.createdAt)}
              </span>
            </DropdownMenuItem>
          ))
        )}

        {notifications.length > 10 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-xs text-muted-foreground">
              Showing 10 of {notifications.length}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
