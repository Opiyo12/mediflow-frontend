import { useTranslation } from "@/i18n";
import { AUDIT_CATEGORY_ICONS } from "../display";
import type { AuditCategory } from "../types";

/** The category of an audit event, with its icon, e.g. "Subscriptions". */
export function AuditCategoryBadge({ category }: { category: AuditCategory }) {
  const { t } = useTranslation();
  const Icon = AUDIT_CATEGORY_ICONS[category];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-xs font-medium whitespace-nowrap text-fg-muted">
      <Icon className="size-3.5" aria-hidden="true" />
      {t(`auditCategory.${category}`)}
    </span>
  );
}
