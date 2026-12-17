import { Building2, Menu, ShieldCheck } from "lucide-react";
import { IconButton } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/i18n";
import { ThemeToggle } from "../../providers/theme";
import { LanguageMenu } from "./LanguageMenu";
import { UserMenu } from "./UserMenu";

/** The bar at the top: menu button, workspace name, language, theme switch and account menu. */
export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuth();
  const { t } = useTranslation();

  if (!user) {
    return null;
  }

  // Show which workspace the user is in: their facility, or the whole platform.
  const WorkspaceIcon = user.facility ? Building2 : ShieldCheck;
  const workspaceName = user.facility?.name ?? t("shell.platformWorkspace");

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Phones only: opens the menu drawer (big screens use the ‹ button on the sidebar) */}
      <IconButton
        icon={Menu}
        label={t("shell.openMenu")}
        onClick={onMenuClick}
        className="-ml-2 lg:hidden"
      />

      {/* Hidden on phones, to leave room for the language, theme and account menus */}
      <div className="hidden min-w-0 items-center gap-2 text-sm font-medium text-fg sm:flex">
        <WorkspaceIcon
          className="size-4 shrink-0 text-fg-subtle"
          aria-hidden="true"
        />
        <span className="truncate">{workspaceName}</span>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <LanguageMenu />
        <ThemeToggle />
        <span className="h-6 w-px bg-line" aria-hidden="true" />
        <UserMenu />
      </div>
    </header>
  );
}
