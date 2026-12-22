import { Fragment } from "react";
import {
  PERMISSION_ACTIONS,
  PERMISSION_GROUPS,
  useRoleText,
} from "@/features/roles";
import type {
  Permission,
  PermissionAction,
  PermissionArea,
} from "@/features/roles";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";

interface PermissionMatrixProps {
  permissions: Permission[];
  /** true = every box is ticked and locked (Facility Admin). */
  hasFullAccess: boolean;
  /** Areas whose module is switched off for the whole platform. */
  offAreas: PermissionArea[];
  onToggle: (
    area: PermissionArea,
    action: PermissionAction,
    isAllowed: boolean,
  ) => void;
}

/**
 * The permission table: one row per area (module), one column per action.
 * A dash means the action doesn't exist in that area (e.g. reports can only be viewed).
 */
export function PermissionMatrix({
  permissions,
  hasFullAccess,
  offAreas,
  onToggle,
}: PermissionMatrixProps) {
  const { t } = useTranslation();
  const { areaName, groupName, approveMeaning } = useRoleText();

  return (
    <div className="relative overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-160 text-sm">
        <thead className="bg-muted/60">
          <tr>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-fg-muted"
            >
              {t("roles.matrix.area")}
            </th>
            {PERMISSION_ACTIONS.map((action) => (
              <th
                key={action}
                scope="col"
                className="w-20 px-2 py-3 text-center text-xs font-semibold text-fg-muted"
              >
                {t(`permissionAction.${action}`)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {PERMISSION_GROUPS.map((group) => (
            <Fragment key={group.key}>
              {/* Group heading, e.g. "CLINICAL CARE" */}
              <tr className="border-t border-line">
                <th
                  scope="colgroup"
                  colSpan={PERMISSION_ACTIONS.length + 1}
                  className="bg-muted/30 px-4 py-2 text-left text-xs font-semibold tracking-wider text-fg-subtle uppercase"
                >
                  {groupName(group.key)}
                </th>
              </tr>

              {group.areas.map((area) => {
                const Icon = area.icon;
                const isOff = offAreas.includes(area.key);
                const approveText = approveMeaning(area.key);
                return (
                  <tr
                    key={area.key}
                    className="border-t border-line transition-colors hover:bg-muted/40"
                  >
                    <th
                      scope="row"
                      className="px-4 py-2.5 text-left font-normal"
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            isOff ? "text-fg-subtle" : "text-primary",
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "font-medium",
                              isOff ? "text-fg-muted" : "text-fg",
                            )}
                          >
                            {areaName(area.key)}
                          </span>
                          {isOff && (
                            <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[11px] text-fg-subtle">
                              {t("roles.matrix.moduleOff")}
                            </span>
                          )}
                          {approveText && (
                            <span className="block text-xs text-fg-subtle">
                              {t("roles.matrix.approve", { text: approveText })}
                            </span>
                          )}
                        </span>
                      </span>
                    </th>

                    {PERMISSION_ACTIONS.map((action) => {
                      if (!area.actions.includes(action)) {
                        return (
                          <td
                            key={action}
                            className="text-center text-fg-subtle"
                          >
                            <span aria-label={t("roles.matrix.notAvailable")}>
                              –
                            </span>
                          </td>
                        );
                      }
                      const permission: Permission = `${area.key}.${action}`;
                      return (
                        <td key={action} className="text-center">
                          <input
                            type="checkbox"
                            aria-label={`${areaName(area.key)}: ${t(`permissionAction.${action}`)}`}
                            checked={
                              hasFullAccess || permissions.includes(permission)
                            }
                            disabled={hasFullAccess}
                            onChange={(event) =>
                              onToggle(area.key, action, event.target.checked)
                            }
                            className="size-4 cursor-pointer rounded accent-primary disabled:cursor-not-allowed"
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
