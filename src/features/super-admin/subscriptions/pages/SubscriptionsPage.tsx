import { useState } from "react";
import { useSearchParams } from "react-router";
import { CreditCard, Layers } from "lucide-react";
import { Alert, LoadingState, PageHeader, Tabs } from "@/components/ui";
import type { TabItem } from "@/components/ui";
import { SubscriptionDialog, usePlans } from "@/features/plans";
import type { Plan, SubscriptionAction } from "@/features/plans";
import { facilitiesApi } from "@/features/super-admin/facilities";
import type { Facility } from "@/features/super-admin/facilities";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { AttentionList } from "../components/AttentionList";
import { PlanCard } from "../components/PlanCard";
import { PlanFormDialog } from "../components/PlanFormDialog";
import { SubscriptionList } from "../components/SubscriptionList";
import { SubscriptionStats } from "../components/SubscriptionStats";
import { getSubscriptionTotals } from "../utils/subscriptionList";

type TabKey = "subscriptions" | "plans";

/** The subscription dialog that is open, and for which facility. */
interface OpenAction {
  action: SubscriptionAction;
  facility: Facility;
}

/**
 * Super admin: Subscriptions & Plans.
 *   "Subscriptions" tab -> every facility's plan and billing, with actions
 *   "Plans" tab         -> the Trial, Basic and Premium plans, editable
 */
export function SubscriptionsPage() {
  const { t } = useTranslation();
  const {
    data: allFacilities,
    isLoading,
    error,
    reload: reloadFacilities,
  } = useApiData(facilitiesApi.listFacilities);
  const {
    plans,
    getPlan,
    isLoading: plansLoading,
    error: plansError,
    reload: reloadPlans,
  } = usePlans();

  // The open tab lives in the URL (?tab=plans), so other pages can link to it.
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: TabKey =
    searchParams.get("tab") === "plans" ? "plans" : "subscriptions";

  const [openAction, setOpenAction] = useState<OpenAction | null>(null);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [message, setMessage] = useState("");

  const tabs: TabItem<TabKey>[] = [
    {
      value: "subscriptions",
      label: t("subs.tab.subscriptions"),
      icon: CreditCard,
    },
    { value: "plans", label: t("subs.tab.plans"), icon: Layers },
  ];

  if ((isLoading && !allFacilities) || plansLoading) {
    return <LoadingState label={t("subs.loading")} />;
  }
  if (error || plansError || !allFacilities) {
    return <Alert variant="error">{error || plansError}</Alert>;
  }

  // Archived facilities aren't billed.
  const facilities = allFacilities.filter(
    (facility) => facility.status !== "closed",
  );

  function openTab(newTab: TabKey) {
    setMessage("");
    setSearchParams(newTab === "plans" ? { tab: "plans" } : {}, {
      replace: true,
    });
  }

  function openDialog(action: SubscriptionAction, facility: Facility) {
    setMessage("");
    setOpenAction({ action, facility });
  }

  return (
    <>
      <title>{`${t("subs.title")} | MediFlow`}</title>
      <PageHeader title={t("subs.title")} description={t("subs.description")} />

      <Tabs
        label={t("subs.sections")}
        tabs={tabs}
        value={tab}
        onChange={openTab}
      />

      {/* `key` replays the fade-in each time a tab opens */}
      <div key={tab} className="mt-6 space-y-6 motion-safe:animate-fade-in">
        {message && <Alert variant="success">{message}</Alert>}

        {tab === "subscriptions" && (
          <>
            <SubscriptionStats
              totals={getSubscriptionTotals(facilities, getPlan)}
            />
            <AttentionList
              facilities={facilities}
              getPlan={getPlan}
              onAction={openDialog}
            />
            <SubscriptionList
              facilities={facilities}
              getPlan={getPlan}
              onAction={openDialog}
            />
          </>
        )}

        {tab === "plans" && (
          <div className="grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.key}
                plan={plan}
                facilityCount={
                  facilities.filter(
                    (facility) => facility.subscription.plan === plan.key,
                  ).length
                }
                onEdit={() => {
                  setMessage("");
                  setEditingPlan(plan);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {openAction && (
        <SubscriptionDialog
          action={openAction.action}
          facility={openAction.facility}
          plans={plans}
          onClose={() => setOpenAction(null)}
          onDone={(doneMessage) => {
            setOpenAction(null);
            setMessage(doneMessage);
            reloadFacilities();
          }}
        />
      )}

      {editingPlan && (
        <PlanFormDialog
          plan={editingPlan}
          facilities={facilities}
          onClose={() => setEditingPlan(null)}
          onSaved={(savedMessage) => {
            setEditingPlan(null);
            setMessage(savedMessage);
            reloadPlans();
            reloadFacilities();
          }}
        />
      )}
    </>
  );
}
