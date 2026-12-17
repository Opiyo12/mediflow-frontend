import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import {
  Avatar,
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownLink,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/i18n";

/** The avatar at the top right. Click it to see your account and sign out. */
export function UserMenu() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  if (!user) {
    return null;
  }

  return (
    <Dropdown
      label={t("account.menu")}
      triggerClassName="flex items-center gap-2.5 rounded-lg p-1 pr-2 transition hover:bg-muted"
      trigger={
        <>
          <Avatar name={user.fullName} />
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-medium text-fg">
              {user.fullName}
            </span>
            <span className="block text-xs text-fg-muted">
              {t(`role.${user.role}`)}
            </span>
          </span>
          <ChevronDown className="size-4 text-fg-subtle" aria-hidden="true" />
        </>
      }
    >
      <div className="px-3 py-2">
        <p className="text-sm font-medium text-fg">{user.fullName}</p>
        <p className="truncate text-xs text-fg-muted">{user.email}</p>
      </div>
      <DropdownDivider />
      <DropdownLink to={ROUTES.home} icon={LayoutDashboard}>
        {t("account.dashboard")}
      </DropdownLink>
      <DropdownDivider />
      <DropdownItem icon={LogOut} tone="danger" onClick={logout}>
        {t("account.signOut")}
      </DropdownItem>
    </Dropdown>
  );
}
