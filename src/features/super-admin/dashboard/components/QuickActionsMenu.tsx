import {
  Archive,
  Ban,
  Building2,
  ChevronDown,
  Clock,
  Plus,
  Zap,
} from "lucide-react";
import {
  Dropdown,
  DropdownDivider,
  DropdownLink,
  getButtonClasses,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { getFacilitiesUrl } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";

/** The super admin's shortcuts, in a classic dropdown menu. */
export function QuickActionsMenu() {
  const { t } = useTranslation();

  return (
    <Dropdown
      label={t("dashboard.quick.title")}
      triggerClassName={getButtonClasses("primary")}
      trigger={
        <>
          <Zap className="size-4" aria-hidden="true" />
          {t("dashboard.quick.title")}
          <ChevronDown className="size-4" aria-hidden="true" />
        </>
      }
    >
      <DropdownLink to={ROUTES.newFacility} icon={Plus}>
        {t("dashboard.quick.register")}
      </DropdownLink>
      <DropdownDivider />
      <DropdownLink to={getFacilitiesUrl("pending")} icon={Clock}>
        {t("dashboard.quick.pending")}
      </DropdownLink>
      <DropdownLink to={getFacilitiesUrl("suspended")} icon={Ban}>
        {t("dashboard.quick.suspended")}
      </DropdownLink>
      <DropdownLink to={getFacilitiesUrl("closed")} icon={Archive}>
        {t("dashboard.quick.archived")}
      </DropdownLink>
      <DropdownDivider />
      <DropdownLink to={getFacilitiesUrl()} icon={Building2}>
        {t("dashboard.quick.all")}
      </DropdownLink>
    </Dropdown>
  );
}
