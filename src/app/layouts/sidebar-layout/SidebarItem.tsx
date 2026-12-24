import { useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { findActiveChild, isLinkActive } from "./navigation";
import type { NavItem } from "./navigation";

interface SidebarItemProps {
  item: NavItem;
  /** Large screens: icons only. */
  isCollapsed: boolean;
  /** Called after a link is clicked (closes the drawer on phones). */
  onNavigate: () => void;
}

const rowClasses =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[0.925rem] font-medium ring-1 ring-inset transition";
// The current page: a solid blue pill, easy to spot.
const activeClasses =
  "bg-primary text-on-primary shadow-md shadow-primary/25 ring-primary";
const idleClasses =
  "text-fg-muted ring-transparent hover:bg-primary-soft hover:text-primary";

/** One menu entry: a simple link, or a group that opens to show its sub-items. */
export function SidebarItem({
  item,
  isCollapsed,
  onNavigate,
}: SidebarItemProps) {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const Icon = item.icon;

  // `null` = follow the page: a group is open while you are on one of its pages.
  // Clicking the group remembers your own choice instead.
  const [openByUser, setOpenByUser] = useState<boolean | null>(null);

  const activeChild = item.children
    ? findActiveChild(pathname, item.children)
    : undefined;
  const isActive = item.children
    ? Boolean(activeChild)
    : isLinkActive(pathname, item.to ?? "", item.end);

  const label = (
    <span className={cn("flex-1 text-left", isCollapsed && "lg:sr-only")}>
      {t(item.label)}
    </span>
  );
  const icon = <Icon className="size-5 shrink-0" aria-hidden="true" />;

  /* ---------- A simple link ---------- */
  // (In the collapsed sidebar a group also becomes a link, to its first page.)
  const linkTo = item.to ?? item.children?.[0]?.to;
  const showAsLink = !item.children || isCollapsed;

  if (showAsLink && linkTo) {
    return (
      <Link
        to={linkTo}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        title={isCollapsed ? t(item.label) : undefined}
        className={cn(
          rowClasses,
          isCollapsed && "lg:justify-center",
          isActive ? activeClasses : idleClasses,
        )}
      >
        {icon}
        {label}
      </Link>
    );
  }

  /* ---------- A group with sub-items ---------- */
  const isOpen = openByUser ?? isActive;
  const children = item.children ?? [];

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpenByUser(!isOpen)}
        className={cn(
          rowClasses,
          isActive && !isOpen ? activeClasses : idleClasses,
          isActive && isOpen && "text-fg",
        )}
      >
        {icon}
        {label}
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-fg-subtle transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        // Sub-items hang off a thin line, indented under the group's icon.
        <ul className="mt-1 ml-5.5 space-y-0.5 border-l border-line pl-3 motion-safe:animate-fade-in">
          {children.map((child) => {
            const isChildActive = child === activeChild;
            return (
              <li key={child.to}>
                <Link
                  to={child.to}
                  onClick={onNavigate}
                  aria-current={isChildActive ? "page" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm transition",
                    isChildActive
                      ? "bg-primary-soft font-medium text-primary"
                      : "text-fg-muted hover:bg-muted hover:text-fg",
                  )}
                >
                  {t(child.label)}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
