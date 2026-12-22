import { useState } from "react";
import type { FormEvent } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Modal,
  Select,
  TextField,
} from "@/components/ui";
import {
  getModulesNeeding,
  groupByCategory,
  MODULE_CATALOG,
  useAvailableModules,
  withRequiredModules,
  useModuleNames,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import {
  getModulesOutsidePlan,
  plansApi,
  PLATFORM_CURRENCY,
} from "@/features/plans";
import type { Plan } from "@/features/plans";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import {
  toFormValues,
  toPlanChanges,
  validatePlanForm,
} from "../utils/planForm";
import type { PlanFormValues } from "../utils/planForm";

interface PlanFormDialogProps {
  plan: Plan;
  /** All facilities, to warn which ones would lose modules. */
  facilities: Facility[];
  onClose: () => void;
  /** Called after saving, with a message to show on the page. */
  onSaved: (message: string) => void;
}

/**
 * Edit a plan: price (or trial length), staff limit, support and modules.
 * The page shows it only while it's open, so it starts fresh every time.
 */
export function PlanFormDialog({
  plan,
  facilities,
  onClose,
  onSaved,
}: PlanFormDialogProps) {
  const { t } = useTranslation();
  const { moduleName, moduleNames, categoryName, neededByText } =
    useModuleNames();
  const { modules: platformModules } = useAvailableModules();
  const [values, setValues] = useState<PlanFormValues>(() =>
    toFormValues(plan),
  );
  const [showErrors, setShowErrors] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const planName = t(`plan.${plan.key}.name`);
  const errors = validatePlanForm(values, plan.key);
  const hasErrors = Object.values(errors).some(Boolean);
  const visibleErrors = showErrors ? errors : {};
  const isTrial = plan.key === "trial";

  // The plan as it would be after saving, to see which facilities lose modules.
  const draftPlan: Plan = { ...plan, ...toPlanChanges(values, plan.key) };
  const affected = facilities
    .filter((facility) => facility.subscription.plan === plan.key)
    .map((facility) => ({
      facility,
      lost: getModulesOutsidePlan(facility.modules, draftPlan),
    }))
    .filter((row) => row.lost.length > 0);

  const platformKeys = platformModules.map((module) => module.key);

  function update(changes: Partial<PlanFormValues>) {
    setValues({ ...values, ...changes });
    setSaveError("");
  }

  function toggleModule(key: ModuleKey, isOn: boolean) {
    update({
      modules: isOn
        ? withRequiredModules([...values.modules, key]) // also the modules it needs
        : values.modules.filter((item) => item !== key),
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (hasErrors) return;

    setIsSaving(true);
    try {
      await plansApi.updatePlan(plan.key, toPlanChanges(values, plan.key));
      onSaved(t("plans.saved", { plan: planName }));
    } catch (error) {
      setSaveError(getErrorMessage(error));
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      size="lg"
      title={t("plans.edit.title", { plan: planName })}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-6" noValidate>
        {/* Price, or trial length */}
        <div className="grid gap-4 sm:grid-cols-2">
          {isTrial ? (
            <TextField
              id="plan-trial-days"
              label={t("plans.form.trialDays")}
              type="number"
              min={7}
              max={90}
              value={values.trialDays}
              onChange={(event) => update({ trialDays: event.target.value })}
              hint={t("plans.form.trialDaysHint")}
              error={visibleErrors.trialDays && t(visibleErrors.trialDays)}
            />
          ) : (
            <TextField
              id="plan-price"
              label={t("plans.form.price", { currency: PLATFORM_CURRENCY })}
              type="number"
              min={1}
              step="any"
              value={values.price}
              onChange={(event) => update({ price: event.target.value })}
              hint={t("plans.form.priceHint")}
              error={visibleErrors.price && t(visibleErrors.price)}
            />
          )}

          <Select
            id="plan-support"
            label={t("plans.form.support")}
            value={values.support}
            onChange={(event) =>
              update({ support: event.target.value as Plan["support"] })
            }
            options={[
              { value: "email", label: t("plan.support.email") },
              { value: "priority", label: t("plan.support.priority") },
            ]}
          />
        </div>
        {isTrial && (
          <p className="-mt-3 text-xs text-fg-muted">
            {t("plans.form.trialFree")}
          </p>
        )}

        {/* Staff limit */}
        <div className="space-y-3">
          <Checkbox
            id="plan-no-staff-limit"
            label={t("plans.form.noStaffLimit")}
            checked={!values.hasStaffLimit}
            onChange={(event) =>
              update({ hasStaffLimit: !event.target.checked })
            }
          />
          {values.hasStaffLimit && (
            <TextField
              id="plan-staff-limit"
              label={t("plans.form.staffLimit")}
              type="number"
              min={1}
              value={values.staffLimit}
              onChange={(event) => update({ staffLimit: event.target.value })}
              error={visibleErrors.staffLimit && t(visibleErrors.staffLimit)}
              className="sm:w-1/2 motion-safe:animate-fade-in"
            />
          )}
        </div>

        {/* Modules */}
        <fieldset>
          <legend className="text-sm font-semibold text-fg">
            {t("plans.form.modules")}
          </legend>
          <p className="mt-0.5 text-sm text-fg-muted">
            {t("plans.form.modulesHint")}
          </p>
          <div className="mt-3">
            <Checkbox
              id="plan-all-modules"
              label={t("plans.form.allModules")}
              checked={values.includesAllModules}
              onChange={(event) =>
                update({ includesAllModules: event.target.checked })
              }
            />
          </div>

          {!values.includesAllModules && (
            <div className="mt-4 space-y-4 rounded-lg border border-line p-4 motion-safe:animate-fade-in">
              {groupByCategory(MODULE_CATALOG).map((group) => (
                <div key={group.category}>
                  <h3 className="mb-2 text-xs font-semibold tracking-wider text-fg-subtle uppercase">
                    {categoryName(group.category)}
                  </h3>
                  <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                    {group.modules.map((module) => {
                      const neededBy = getModulesNeeding(
                        module.key,
                        values.modules,
                      );
                      const isChecked =
                        module.isCore || values.modules.includes(module.key);
                      const isLocked =
                        module.isCore || (isChecked && neededBy.length > 0);
                      return (
                        <label
                          key={module.key}
                          title={
                            isLocked && !module.isCore
                              ? neededByText(neededBy)
                              : undefined
                          }
                          className="flex cursor-pointer items-start gap-2 text-sm text-fg has-disabled:cursor-not-allowed"
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-primary disabled:cursor-not-allowed"
                            checked={isChecked}
                            disabled={isLocked}
                            onChange={(event) =>
                              toggleModule(module.key, event.target.checked)
                            }
                          />
                          <span>
                            {moduleName(module.key)}
                            {module.isCore && (
                              <span className="ml-1.5 text-xs text-primary">
                                {t("plans.form.core")}
                              </span>
                            )}
                            {!platformKeys.includes(module.key) &&
                              !module.isCore && (
                                <span className="ml-1.5 text-xs text-fg-subtle">
                                  · {t("plans.form.platformOff")}
                                </span>
                              )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </fieldset>

        {/* Facilities that would lose modules */}
        {affected.length > 0 && (
          <Alert variant="warning">
            <p>{t("plans.form.affected")}</p>
            <ul className="mt-2 space-y-1">
              {affected.map(({ facility, lost }) => (
                <li key={facility.id}>
                  <strong className="font-semibold">{facility.name}</strong>
                  {": "}
                  {moduleNames(lost)}
                </li>
              ))}
            </ul>
          </Alert>
        )}

        {saveError && <Alert variant="error">{saveError}</Alert>}

        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {t("plans.form.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
