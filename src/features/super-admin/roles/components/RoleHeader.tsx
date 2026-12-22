import { Copy, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { ALL_PERMISSIONS, useRoleText } from "@/features/roles";
import type { Role } from "@/features/roles";
import { useTranslation } from "@/i18n";

interface RoleHeaderProps {
  role: Role;
  /** How many permissions are ticked right now (including unsaved changes). */
  permissionCount: number;
  onEditDetails: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

/** The top of the role editor: name, badges, buttons and how much access the role has. */
export function RoleHeader({
  role,
  permissionCount,
  onEditDetails,
  onDuplicate,
  onDelete,
}: RoleHeaderProps) {
  const { t, plural } = useTranslation();
  const { roleName, roleDescription } = useRoleText();
  const total = ALL_PERMISSIONS.length;
  const description = roleDescription(role);
  const percent = Math.round((permissionCount / total) * 100);

  return (
    <div className="flex flex-wrap items-start gap-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/20">
        <ShieldCheck className="size-6" aria-hidden="true" />
      </span>

      <div className="min-w-60 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-fg">{roleName(role)}</h2>
          {role.hasFullAccess && (
            <Badge tone="success">{t("roles.fullAccess")}</Badge>
          )}
          <Badge tone={role.isBuiltIn ? "neutral" : "accent"}>
            {role.isBuiltIn ? t("roles.builtIn") : t("roles.custom")}
          </Badge>
        </div>
        {description && (
          <p className="mt-0.5 text-sm text-fg-muted">{description}</p>
        )}

        <p className="mt-3 text-xs text-fg-muted">
          {t("roles.header.usage", {
            count: permissionCount,
            total,
            staff: t(`roles.staffCount.${plural(role.staffCount)}`, {
              count: role.staffCount,
            }),
          })}
        </p>
        <div className="mt-1.5 h-1.5 max-w-sm overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {!role.isBuiltIn && (
          <Button variant="secondary" onClick={onEditDetails}>
            <Pencil className="size-4" aria-hidden="true" />
            {t("roles.editDetails")}
          </Button>
        )}
        {!role.hasFullAccess && (
          <Button variant="secondary" onClick={onDuplicate}>
            <Copy className="size-4" aria-hidden="true" />
            {t("roles.duplicate")}
          </Button>
        )}
        {!role.isBuiltIn && (
          <span
            title={role.staffCount > 0 ? t("roles.deleteBlocked") : undefined}
          >
            <Button
              variant="ghost"
              onClick={onDelete}
              disabled={role.staffCount > 0}
              className="text-danger hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {t("roles.delete")}
            </Button>
          </span>
        )}
      </div>
    </div>
  );
}
