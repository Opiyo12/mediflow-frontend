import { ChevronLeft, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { IconButton } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import type { NavGroup } from "./navigation";
import { SidebarItem } from "./SidebarItem";

interface SidebarProps {
  /** The menu to show. */
  navGroups: NavGroup[];
  /** Small line under the logo, e.g. "Platform Administration". */
  subtitle: string;
  /** Large screens: show icons only. */
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  /** Small screens: the sidebar slides in only when open. */
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
}

export function Sidebar({
  navGroups,
  subtitle,
  isCollapsed,
  onToggleCollapsed,
  isDrawerOpen,
  onCloseDrawer,
}: SidebarProps) {
  const { t } = useTranslation();

  return (
    <>
      {/* Dark overlay behind the open drawer on small screens */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[2px] motion-safe:animate-fade-in lg:hidden"
          onClick={onCloseDrawer}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface",
          "transition-[width,translate] duration-300 lg:translate-x-0",
          isDrawerOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed && "lg:w-20",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center justify-between border-b border-line px-5",
            isCollapsed && "lg:justify-center lg:px-0",
          )}
        >
          <Logo subtitle={subtitle} collapsed={isCollapsed} />

          {/* Phones: close the drawer */}
          <IconButton
            icon={X}
            label={t("shell.closeMenu")}
            onClick={onCloseDrawer}
            className="lg:hidden"
          />
        </div>

        {/* Large screens: the round ‹ button on the sidebar's edge shrinks it to icons (› opens it again) */}
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={
            isCollapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")
          }
          title={
            isCollapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")
          }
          className="absolute top-5 -right-3 z-10 hidden size-6 items-center justify-center rounded-full border border-line bg-surface text-fg-muted shadow-sm transition hover:border-primary hover:text-primary lg:flex"
        >
          <ChevronLeft
            className={cn(
              "size-4 transition-transform duration-300",
              isCollapsed && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>

        <nav
          aria-label={t("shell.mainMenu")}
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          {navGroups.map((group) => (
            <div key={group.label} className="mb-6">
              <p
                className={cn(
                  "mb-2 px-3 text-[0.7rem] font-semibold tracking-wider text-fg-subtle uppercase",
                  isCollapsed && "lg:sr-only",
                )}
              >
                {t(group.label)}
              </p>

              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <SidebarItem
                      item={item}
                      isCollapsed={isCollapsed}
                      onNavigate={onCloseDrawer}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
