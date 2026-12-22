import { useState } from "react";
import { Alert, ChoiceCard } from "@/components/ui";
import { useModuleNames } from "@/features/modules";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { usePlanPrice } from "../../hooks/usePlanPrice";
import { plansApi } from "../../api/plansApi";
import {
  getModulesOutsidePlan,
  isOverStaffLimit,
  PAID_PLAN_KEYS,
} from "../../planRules";
import type { Plan, PlanKey, SubscribedFacility } from "../../types";
import { PlanFeatures } from "../PlanDetails";
import { DialogFrame } from "./DialogFrame";

interface ChangePlanDialogProps {
  facility: SubscribedFacility;
  plans: Plan[];
  onClose: () => void;
  /** Called after the change, with a message to show on the page. */
  onDone: (message: string) => void;
}

/**
 * Moves a facility to another paid plan. Before saving it shows
 * which modules the facility would lose and if it has too many staff.
 */
export function ChangePlanDialog({
  facility,
  plans,
  onClose,
  onDone,
}: ChangePlanDialogProps) {
  const { t } = useTranslation();
  const { moduleNames } = useModuleNames();
  const getPrice = usePlanPrice();
  const current = facility.subscription.plan;
  const paidPlans = plans.filter((plan) => PAID_PLAN_KEYS.includes(plan.key));

  // Start with the first paid plan the facility is NOT on.
  const [chosenKey, setChosenKey] = useState<PlanKey>(
    paidPlans.find((plan) => plan.key !== current)?.key ?? "basic",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const chosenPlan = plans.find((plan) => plan.key === chosenKey);
  const removedModules = chosenPlan
    ? getModulesOutsidePlan(facility.modules, chosenPlan)
    : [];
  const isOverLimit =
    chosenPlan !== undefined &&
    isOverStaffLimit(facility.staffCount, chosenPlan);
  const chosenName = t(`plan.${chosenKey}.name`);

  async function save() {
    setIsSaving(true);
    setError("");
    try {
      await plansApi.changePlan(facility.id, chosenKey);
      onDone(
        t("sub.changePlan.done", { name: facility.name, plan: chosenName }),
      );
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      setIsSaving(false);
    }
  }

  return (
    <DialogFrame
      title={t("sub.changePlan.title", { name: facility.name })}
      size="lg"
      confirmLabel={t("sub.changePlan")}
      isSaving={isSaving}
      canConfirm={chosenKey !== current}
      error={error}
      onConfirm={save}
      onClose={onClose}
    >
      <p className="text-sm text-fg-muted">
        {t("sub.changePlan.current", { plan: t(`plan.${current}.name`) })}
      </p>

      <fieldset className="mt-4">
        <legend className="sr-only">{t("sub.plan")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {paidPlans.map((plan) => (
            <ChoiceCard
              key={plan.key}
              type="radio"
              name="new-plan"
              title={t(`plan.${plan.key}.name`)}
              description={t(`plan.${plan.key}.description`)}
              checked={chosenKey === plan.key}
              disabled={plan.key === current}
              onChange={() => setChosenKey(plan.key)}
            >
              <p className="mt-3 text-sm font-semibold text-fg">
                {getPrice(plan)}
              </p>
              <div className="mt-2">
                <PlanFeatures plan={plan} size="xs" />
              </div>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 space-y-3">
        <Alert variant="info">
          {current === "trial"
            ? t("sub.changePlan.fromTrial")
            : t("sub.changePlan.betweenPaid")}
        </Alert>

        {removedModules.length > 0 && (
          <Alert variant="warning">
            {t("sub.changePlan.removedModules", { plan: chosenName })}{" "}
            <strong className="font-semibold">
              {moduleNames(removedModules)}
            </strong>
          </Alert>
        )}

        {isOverLimit && chosenPlan && (
          <Alert variant="warning">
            {t("sub.changePlan.overStaff", {
              name: facility.name,
              count: facility.staffCount,
              limit: chosenPlan.staffLimit ?? "",
            })}
          </Alert>
        )}
      </div>
    </DialogFrame>
  );
}
