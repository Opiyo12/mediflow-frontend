import { NavLink } from "react-router";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useAuth } from "@/features/auth";
import { cn } from "@/lib/cn";
import { getNavigationForRole } from "./navigation";

interface SidebarProps {
  /** On small screens the sidebar slides in only when open. */
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const navGroups = getNavigationForRole(user.role);

  return (
    <>
      {/* Dark overlay behind the open sidebar on small screens */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-5">
          <Logo />
        </div>

        <nav
          aria-label="Main menu"
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          {navGroups.map((group) => (
            <div key={group.label} className="mb-6">
              <p className="mb-2 px-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                {group.label}
              </p>

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                            isActive
                              ? "bg-primary-soft text-primary"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                          )
                        }
                      >
                        <Icon className="size-4.5" aria-hidden="true" />
                        {item.label}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-danger"
          >
            <LogOut className="size-4.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
