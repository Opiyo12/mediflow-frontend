import { Lock } from "lucide-react";
import { Badge } from "@/components/ui";
import { countPermissions, useRoleText } from "@/features/roles";
import type { Role } from "@/features/roles";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";

interface RoleListProps {
  roles: Role[];
  selectedRoleId: string;
  onSelect: (roleId: string) => void;
}

/** The list of roles on the left. Click a role to see and edit its permissions. */
export function RoleList({ roles, selectedRoleId, onSelect }: RoleListProps) {
  const { t, plural } = useTranslation();
  const { roleName } = useRoleText();

  return (
    <nav aria-label={t("roles.listTitle")} className="space-y-1.5">
      {roles.map((role) => {
        const isSelected = role.id === selectedRoleId;
        return (
          <button
            key={role.id}
            type="button"
            aria-current={isSelected ? "true" : undefined}
            onClick={() => onSelect(role.id)}
            className={cn(
              "w-full rounded-lg border px-3.5 py-3 text-left transition-colors duration-200",
              isSelected
                ? "border-primary/40 bg-primary-soft"
                : "border-transparent hover:bg-muted",
            )}
          >
            <span className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold",
                  isSelected ? "text-primary" : "text-fg",
                )}
              >
                {role.hasFullAccess && (
                  <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                )}
                {roleName(role)}
              </span>
              {!role.isBuiltIn && (
                <Badge tone="accent">{t("roles.custom")}</Badge>
              )}
            </span>
            <span className="mt-1 block text-xs text-fg-muted">
              {role.hasFullAccess
                ? t("roles.fullAccess")
                : t(`roles.permissionCount.${plural(countPermissions(role))}`, {
                    count: countPermissions(role),
                  })}
              {" · "}
              {t(`roles.staffCount.${plural(role.staffCount)}`, {
                count: role.staffCount,
              })}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
