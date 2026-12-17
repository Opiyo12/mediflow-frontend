import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import { cn } from "@/lib/cn";
import type { NavGroup } from "./navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

// Remembers whether the sidebar was collapsed, so it stays that way after a refresh.
const COLLAPSED_KEY = "mediflow.sidebarCollapsed";

/**
 * The frame shared by every signed-in page: sidebar + top bar + page content.
 * The current page is rendered where <Outlet /> is.
 * SuperAdminLayout and FacilityLayout use it, each with their own menu.
 *
 *   - Large screens: the sidebar is always there. The ‹ button on its edge shrinks it to icons.
 *   - Small screens: the hamburger in the top bar slides the sidebar in as a drawer.
 */
export function SidebarLayout({
  navGroups,
  subtitle,
}: {
  navGroups: NavGroup[];
  /** Shown under the logo, e.g. "Platform Administration" or the facility's name. */
  subtitle: string;
}) {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === "true",
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  function toggleCollapsed() {
    setIsCollapsed(!isCollapsed);
    localStorage.setItem(COLLAPSED_KEY, String(!isCollapsed));
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        navGroups={navGroups}
        subtitle={subtitle}
        // The phone drawer always shows the full menu, even if the big-screen sidebar is collapsed.
        isCollapsed={isCollapsed && !isDrawerOpen}
        onToggleCollapsed={toggleCollapsed}
        isDrawerOpen={isDrawerOpen}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      <div
        className={cn(
          "transition-[padding] duration-300",
          isCollapsed ? "lg:pl-20" : "lg:pl-64",
        )}
      >
        <Topbar onMenuClick={() => setIsDrawerOpen(true)} />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* `key` replays a soft fade-in every time the page changes */}
          <div key={location.pathname} className="motion-safe:animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
