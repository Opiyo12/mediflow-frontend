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

/** The super admin's shortcuts, in a classic dropdown menu. */
export function QuickActionsMenu() {
  return (
    <Dropdown
      label="Quick actions"
      triggerClassName={getButtonClasses("primary")}
      trigger={
        <>
          <Zap className="size-4" aria-hidden="true" />
          Quick actions
          <ChevronDown className="size-4" aria-hidden="true" />
        </>
      }
    >
      <DropdownLink to={ROUTES.newFacility} icon={Plus}>
        Register a facility
      </DropdownLink>
      <DropdownDivider />
      <DropdownLink to={getFacilitiesUrl("pending")} icon={Clock}>
        Pending activation
      </DropdownLink>
      <DropdownLink to={getFacilitiesUrl("suspended")} icon={Ban}>
        Suspended facilities
      </DropdownLink>
      <DropdownLink to={getFacilitiesUrl("closed")} icon={Archive}>
        Archived facilities
      </DropdownLink>
      <DropdownDivider />
      <DropdownLink to={getFacilitiesUrl()} icon={Building2}>
        All facilities
      </DropdownLink>
    </Dropdown>
  );
}
