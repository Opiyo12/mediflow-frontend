import { useState } from "react";
import { useParams, useSearchParams } from "react-router";
import {
  Activity,
  Blocks,
  ChevronDown,
  CreditCard,
  LayoutGrid,
  Settings2,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import {
  Alert,
  Button,
  Dropdown,
  DropdownDivider,
  DropdownItem,
  LoadingState,
  PageHeader,
  Tabs,
  getButtonClasses,
} from "@/components/ui";
import type { TabItem } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useApiData } from "@/hooks/useApiData";
import { facilitiesApi } from "../api/facilitiesApi";
import { DeleteFacilityDialog } from "../components/DeleteFacilityDialog";
import { FacilityStatusBadge } from "../components/FacilityStatusBadge";
import { FacilityStatusDialog } from "../components/FacilityStatusDialog";
import { ActivityTab } from "../components/details/ActivityTab";
import { AdministrationTab } from "../components/details/AdministrationTab";
import { ConfigurationTab } from "../components/details/ConfigurationTab";
import { ModulesTab } from "../components/details/ModulesTab";
import { OverviewTab } from "../components/details/OverviewTab";
import { StaffTab } from "../components/details/StaffTab";
import { SubscriptionTab } from "../components/details/SubscriptionTab";
import {
  ACTIONS_BY_STATUS,
  FACILITY_ACTIONS,
  FACILITY_STATUS_DISPLAY,
  FACILITY_TYPE_LABELS,
} from "../constants";
import type { FacilityAction } from "../types";
import { formatLocation } from "../utils/formatAddress";

type TabKey =
  | "overview"
  | "administration"
  | "modules"
  | "staff"
  | "subscription"
  | "activity"
  | "configuration";

const TABS: TabItem<TabKey>[] = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "administration", label: "Administration", icon: ShieldCheck },
  { value: "modules", label: "Modules", icon: Blocks },
  { value: "staff", label: "Staff", icon: Users },
  { value: "subscription", label: "Subscription", icon: CreditCard },
  { value: "activity", label: "Activity", icon: Activity },
  { value: "configuration", label: "Configuration", icon: Settings2 },
];

export function FacilityDetailsPage() {
  const { facilityId = "" } = useParams();
  const {
    data: facility,
    isLoading,
    error,
    reload,
  } = useApiData(() => facilitiesApi.getFacility(facilityId), [facilityId]);

  // The open tab lives in the URL (?tab=staff), so it survives a refresh.
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab = TABS.some((item) => item.value === tabParam)
    ? (tabParam as TabKey)
    : "overview";

  const [actionToConfirm, setActionToConfirm] = useState<FacilityAction | null>(
    null,
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const backLink = { to: ROUTES.facilities, label: "All facilities" };

  // Show the spinner only on the first load (after changes, keep showing the old data while it refreshes).
  if (isLoading && !facility) {
    return <LoadingState label="Loading facility…" />;
  }

  if (error || !facility) {
    return (
      <>
        <PageHeader title="Facility" backLink={backLink} />
        <Alert variant="error">
          {error || "This facility could not be found."}
        </Alert>
      </>
    );
  }

  // "Positive" actions (activate, reinstate, restore) get a button;
  // "danger" actions (suspend, close) go in the Manage menu.
  const actions = ACTIONS_BY_STATUS[facility.status];
  const mainAction = actions.find(
    (action) => FACILITY_ACTIONS[action].tone === "primary",
  );
  const MainActionIcon = mainAction ? FACILITY_ACTIONS[mainAction].icon : null;
  const menuActions = actions.filter((action) => action !== mainAction);
  const isArchived = facility.status === "closed";
  const banner = FACILITY_STATUS_DISPLAY[facility.status].banner;

  function openTab(newTab: TabKey) {
    setSearchParams(newTab === "overview" ? {} : { tab: newTab }, {
      replace: true,
    });
  }

  return (
    <>
      <title>{`${facility.name} | MediFlow`}</title>
      <PageHeader
        backLink={backLink}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {facility.name}
            <FacilityStatusBadge status={facility.status} />
          </span>
        }
        description={`${FACILITY_TYPE_LABELS[facility.type]} · ${formatLocation(facility.address)} · ${facility.registrationNumber}`}
        actions={
          <>
            {mainAction && MainActionIcon && (
              <Button onClick={() => setActionToConfirm(mainAction)}>
                <MainActionIcon className="size-4" aria-hidden="true" />
                {FACILITY_ACTIONS[mainAction].label}
              </Button>
            )}

            {(menuActions.length > 0 || isArchived) && (
              <Dropdown
                label="Manage facility"
                triggerClassName={getButtonClasses("secondary")}
                trigger={
                  <>
                    Manage
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </>
                }
              >
                {menuActions.map((action) => (
                  <DropdownItem
                    key={action}
                    icon={FACILITY_ACTIONS[action].icon}
                    tone={
                      FACILITY_ACTIONS[action].tone === "danger"
                        ? "danger"
                        : "default"
                    }
                    onClick={() => setActionToConfirm(action)}
                  >
                    {FACILITY_ACTIONS[action].label}
                  </DropdownItem>
                ))}
                {isArchived && (
                  <>
                    {menuActions.length > 0 && <DropdownDivider />}
                    <DropdownItem
                      icon={Trash2}
                      tone="danger"
                      onClick={() => setIsDeleteOpen(true)}
                    >
                      Delete permanently
                    </DropdownItem>
                  </>
                )}
              </Dropdown>
            )}
          </>
        }
      />

      {banner && (
        <div className="mb-6">
          <Alert variant={banner.variant}>{banner.message}</Alert>
        </div>
      )}

      <Tabs
        label="Facility sections"
        tabs={TABS}
        value={tab}
        onChange={openTab}
      />

      {/* `key` replays the fade-in each time a tab opens */}
      <div key={tab} className="mt-6 motion-safe:animate-fade-in">
        {tab === "overview" && <OverviewTab facility={facility} />}
        {tab === "administration" && <AdministrationTab facility={facility} />}
        {tab === "modules" && (
          <ModulesTab
            facility={facility}
            onConfigure={() => openTab("configuration")}
          />
        )}
        {tab === "staff" && <StaffTab facility={facility} />}
        {tab === "subscription" && (
          <SubscriptionTab facility={facility} onChanged={reload} />
        )}
        {tab === "activity" && <ActivityTab facility={facility} />}
        {tab === "configuration" && (
          <ConfigurationTab
            key={facility.status}
            facility={facility}
            onSaved={reload}
          />
        )}
      </div>

      <FacilityStatusDialog
        facility={facility}
        action={actionToConfirm}
        onClose={() => setActionToConfirm(null)}
        onChanged={reload}
      />
      <DeleteFacilityDialog
        facility={facility}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
      />
    </>
  );
}
