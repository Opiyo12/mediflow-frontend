import { Building2, Menu, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui";
import { ROLE_LABELS, useAuth } from "@/features/auth";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  // Show which workspace the user is in: their facility, or the whole platform.
  const WorkspaceIcon = user.facility ? Building2 : ShieldCheck;
  const workspaceName = user.facility?.name ?? "MediFlow Platform";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="-ml-2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-700">
        <WorkspaceIcon
          className="size-4 shrink-0 text-slate-400"
          aria-hidden="true"
        />
        <span className="truncate">{workspaceName}</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-900">{user.fullName}</p>
          <p className="text-xs text-slate-500">{ROLE_LABELS[user.role]}</p>
        </div>
        <Avatar name={user.fullName} />
      </div>
    </header>
  );
}
