'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Target,
  Handshake,
  DollarSign,
  CalendarDays,
  GitBranch,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useUIStore } from '../../../stores/ui.store.js'
import { useFeature } from '../../auth/hooks/useFeature.js'
import { FEATURES } from '@gekko/constants'
import { cn } from '../../../lib/utils.js'

/**
 * @typedef {{ href: string, label: string, icon: import('react').ElementType, featureKey: string | null }} NavItem
 */

/** @type {NavItem[]} */
const NAV_ITEMS = [
  { href: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard, featureKey: FEATURES.DASHBOARD_VIEW },
  { href: '/projects',   label: 'Projects',   icon: FolderKanban,    featureKey: FEATURES.PROJECTS_VIEW },
  { href: '/employees',  label: 'Employees',  icon: Users,           featureKey: FEATURES.EMPLOYEES_VIEW },
  { href: '/leads',      label: 'Leads',      icon: Target,          featureKey: FEATURES.LEADS_VIEW },
  { href: '/clients',    label: 'Clients',    icon: Handshake,       featureKey: FEATURES.CLIENTS_VIEW },
  { href: '/finance',    label: 'Finance',    icon: DollarSign,      featureKey: FEATURES.FINANCE_VIEW },
  { href: '/calendar',   label: 'Calendar',   icon: CalendarDays,    featureKey: FEATURES.CALENDAR_VIEW },
  { href: '/github',     label: 'GitHub',     icon: GitBranch,       featureKey: FEATURES.GITHUB_VIEW },
]

/**
 * A single nav link. Hidden when user lacks the required feature.
 * @param {{ item: NavItem, collapsed: boolean, active: boolean }} props
 */
function NavLink({ item, collapsed, active }) {
  const hasFeature = useFeature(item.featureKey ?? '')
  if (item.featureKey && !hasFeature) return null

  const Icon = item.icon

  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
        'hover:bg-accent hover:text-accent-foreground',
        active
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground',
        collapsed && 'justify-center px-2',
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  )
}

/**
 * Collapsible left sidebar with feature-gated navigation links.
 * Collapse state is stored in ui.store.js.
 */
export function AppSidebar() {
  const pathname     = usePathname()
  const { isSidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <aside
      data-testid="app-sidebar"
      className={cn(
        'flex flex-col border-r border-border bg-card transition-all duration-200',
        isSidebarCollapsed ? 'w-14' : 'w-64',
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-border px-3',
          isSidebarCollapsed ? 'justify-center' : 'gap-2',
        )}
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
          G
        </div>
        {!isSidebarCollapsed && (
          <span className="font-semibold text-sm text-foreground truncate">Gekko Internal</span>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            collapsed={isSidebarCollapsed}
            active={pathname === item.href || pathname.startsWith(item.href + '/')}
          />
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="shrink-0 border-t border-border p-2">
        <button
          onClick={toggleSidebar}
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-muted-foreground',
            'hover:bg-accent hover:text-accent-foreground transition-colors',
            isSidebarCollapsed && 'justify-center px-2',
          )}
        >
          {isSidebarCollapsed
            ? <ChevronRight className="h-4 w-4" />
            : <><ChevronLeft className="h-4 w-4" /><span>Collapse</span></>
          }
        </button>
      </div>
    </aside>
  )
}
