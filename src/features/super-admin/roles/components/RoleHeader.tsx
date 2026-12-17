import { Copy, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { ALL_PERMISSIONS } from "@/features/roles";
import type { Role } from "@/features/roles";
import { pluralize } from "@/lib/format";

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
  const total = ALL_PERMISSIONS.length;
  const percent = Math.round((permissionCount / total) * 100);

  return (
    <div className="flex flex-wrap items-start gap-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/20">
        <ShieldCheck className="size-6" aria-hidden="true" />
      </span>

      <div className="min-w-60 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-fg">{role.name}</h2>
          {role.hasFullAccess && <Badge tone="success">Full access</Badge>}
          <Badge tone={role.isBuiltIn ? "neutral" : "accent"}>
            {role.isBuiltIn ? "Built-in" : "Custom"}
          </Badge>
        </div>
        {role.description && (
          <p className="mt-0.5 text-sm text-fg-muted">{role.description}</p>
        )}

        <p className="mt-3 text-xs text-fg-muted">
          {permissionCount} of {total} permissions ·{" "}
          {pluralize(role.staffCount, "staff member", "staff")} in all
          facilities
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
            Edit details
          </Button>
        )}
        {!role.hasFullAccess && (
          <Button variant="secondary" onClick={onDuplicate}>
            <Copy className="size-4" aria-hidden="true" />
            Duplicate
          </Button>
        )}
        {!role.isBuiltIn && (
          <span
            title={
              role.staffCount > 0
                ? "Staff still have this role. Give them another role first."
                : undefined
            }
          >
            <Button
              variant="ghost"
              onClick={onDelete}
              disabled={role.staffCount > 0}
              className="text-danger hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </Button>
          </span>
        )}
      </div>
    </div>
  );
}
