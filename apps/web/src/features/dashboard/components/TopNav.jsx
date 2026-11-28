"use client";

import { usePathname, useRouter } from "next/navigation";
import { Menu, Settings } from "lucide-react";
import { useUIStore } from "../../../stores/ui.store.js";
import { useAuthStore } from "../../../stores/auth.store.js";
import { useAuth } from "../../auth/hooks/useAuth.js";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../../components/ui/avatar.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu.jsx";
import { NotificationBell } from "../../notifications/components/NotificationBell.jsx";

/** Map of path prefixes → page titles */
const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/employees": "Employees",
  "/leads": "Leads",
  "/clients": "Clients",
  "/finance": "Finance",
  "/calendar": "Calendar",
  "/github": "GitHub Activity",
};

/**
 * Derives a human-readable page title from the current pathname.
 * @param {string} pathname
 * @returns {string}
 */
function getPageTitle(pathname) {
  for (const [prefix, title] of Object.entries(PAGE_TITLES)) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) return title;
  }
  return "Portal";
}

/**
 * Extracts initials from a full name for the avatar fallback.
 * @param {string} name
 * @returns {string}
 */
function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Top navigation bar for the portal shell.
 * Contains: sidebar toggle, page title, notification bell, user menu.
 */
export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleSidebar } = useUIStore();
  const { user, employeeName } = useAuthStore();
  const { logout, isSuperuser } = useAuth();
  const { openModal } = useUIStore();

  // Priority: Firestore employee name → Google display name → email
  const displayName =
    employeeName ?? user?.displayName ?? user?.email ?? "Gekko";
  const photoURL = user?.photoURL ?? null;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
      {/* Left — hamburger + page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-sm font-semibold text-foreground">
          {getPageTitle(pathname)}
        </h1>
      </div>

      {/* Right — notification bell + user menu */}
      <div className="flex items-center gap-2">
        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="User menu"
              className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-accent transition-colors"
            >
              <Avatar className="h-7 w-7">
                <AvatarImage src={photoURL} alt={displayName} />
                <AvatarFallback className="text-xs">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium text-foreground sm:block max-w-[140px] truncate">
                {displayName}
              </span>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="font-medium truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.email}
              </p>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => router.push(`/employees/${user?.uid}`)}
            >
              My Profile
            </DropdownMenuItem>

            {isSuperuser && (
              <DropdownMenuItem
                onClick={() => openModal("manage-access")}
                className="flex items-center gap-2"
              >
                <Settings className="h-3.5 w-3.5" />
                Manage Access
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={logout}
              className="text-destructive focus:text-destructive"
            >
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
