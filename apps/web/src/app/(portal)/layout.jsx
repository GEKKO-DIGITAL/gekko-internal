"use client";

// All portal routes are authenticated — never statically prerender
export const dynamic = "force-dynamic";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { onIdTokenChanged } from "firebase/auth";
import {
  Building2,
  Calendar,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { auth, signOutUser } from "../../lib/firebase.js";
import { useAuthStore } from "../../stores/auth.store.js";
import { apiClient } from "../../lib/api-client.js";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    feature: FEATURES.DASHBOARD_VIEW,
  },
  {
    href: "/projects",
    label: "Projects",
    icon: FolderKanban,
    feature: FEATURES.PROJECTS_VIEW,
  },
  {
    href: "/employees",
    label: "Employees",
    icon: Users,
    feature: FEATURES.EMPLOYEES_VIEW,
  },
  {
    href: "/leads",
    label: "Leads",
    icon: Target,
    feature: FEATURES.LEADS_VIEW,
  },
  {
    href: "/clients",
    label: "Clients",
    icon: Building2,
    feature: FEATURES.CLIENTS_VIEW,
  },
  {
    href: "/finance",
    label: "Finance",
    icon: Wallet,
    feature: FEATURES.FINANCE_VIEW,
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: Calendar,
    feature: FEATURES.CALENDAR_VIEW,
  },
  {
    href: "/github",
    label: "GitHub",
    icon: GitBranch,
    feature: FEATURES.GITHUB_VIEW,
  },
];

/**
 * Sets or clears the auth-token cookie that Next.js proxy reads.
 * @param {string|null} token
 */
function syncAuthCookie(token) {
  if (token) {
    document.cookie = `auth-token=${token}; path=/; max-age=3600; SameSite=Strict`;
  } else {
    document.cookie = "auth-token=; path=/; max-age=0; SameSite=Strict";
  }
}

export default function PortalLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, features, setUser, clearUser, isLoading } = useAuthStore();

  useEffect(() => {
    // onIdTokenChanged fires on sign-in AND whenever Firebase auto-refreshes the token (every hour)
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        syncAuthCookie(null);
        clearUser();
        router.push("/login");
        return;
      }

      try {
        // Keep cookie in sync with current token
        const token = await firebaseUser.getIdToken();
        syncAuthCookie(token);

        // Load employee profile + feature array from /api/auth/me (works for all active employees)
        const { data } = await apiClient.get("/api/auth/me");
        setUser(
          firebaseUser,
          data.data?.features ?? [],
          Boolean(data.data?.isSuperuser),
        );
      } catch (err) {
        console.error("[Portal] Auth error:", err);
        syncAuthCookie(null);
        clearUser();
        router.push("/login");
      }
    });

    return () => unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSignOut() {
    await signOutUser();
    syncAuthCookie(null);
    clearUser();
    router.push("/login");
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) =>
    features.includes(item.feature),
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-card">
        <div className="flex h-14 items-center border-b border-border px-5">
          <Link
            href="/dashboard"
            className="text-base font-bold tracking-tight text-foreground"
          >
            Gekko Internal
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Portal navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          {user?.email && (
            <p className="mb-2 truncate px-2 text-xs text-muted-foreground">
              {user.email}
            </p>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
