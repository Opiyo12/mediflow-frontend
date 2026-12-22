import { Alert, LoadingState } from "@/components/ui";
import {
  getModulesNeeding,
  groupByCategory,
  ModuleCard,
  useAvailableModules,
  useModuleNames,
  withRequiredModules,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import { isModuleInPlan } from "@/features/plans";
import type { Plan } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { DEPARTMENTS } from "../constants";
import type { ConfigurationValues, DepartmentKey } from "../types";

interface FacilityConfigFieldsProps {
  values: ConfigurationValues;
  errors?: { modules?: string; departments?: string };
  onChange: (values: ConfigurationValues) => void;
  /** The facility's plan: modules outside it are shown but can't be switched on. */
  plan?: Plan;
  /** true = look only, no changes (e.g. for an archived facility). */
  disabled?: boolean;
}

/** Adds the item to the list, or removes it if it is already there. */
function toggle<TItem>(list: TItem[], item: TItem): TItem[] {
  return list.includes(item)
    ? list.filter((existing) => existing !== item)
    : [...list, item];
}

/**
 * Pick the modules and departments of a facility.
 * Used by the registration form AND the Configuration tab.
 * Only modules switched on in Module Management AND included in
 * the facility's plan can be chosen; core modules are always on.
 */
export function FacilityConfigFields({
  values,
  errors = {},
  onChange,
  plan,
  disabled = false,
}: FacilityConfigFieldsProps) {
  const { t } = useTranslation();
  const { categoryName, neededByText } = useModuleNames();
  const { modules, isLoading, error } = useAvailableModules();

  /** true when the plan includes the module (or no plan is given). */
  function isInPlan(key: ModuleKey) {
    return !plan || isModuleInPlan(plan, key);
  }
  const planName = plan ? t(`plan.${plan.key}.name`) : "";

  function toggleModule(key: ModuleKey, isOn: boolean) {
    const modules = isOn
      ? withRequiredModules([...values.modules, key]) // also the modules it needs
      : values.modules.filter((item) => item !== key);
    onChange({ ...values, modules });
  }

  /** e.g. "Discharge needs it" when a chosen module needs this one. */
  function describeNeededBy(key: ModuleKey) {
    if (!values.modules.includes(key)) return undefined;
    return neededByText(getModulesNeeding(key, values.modules));
  }

  function toggleDepartment(department: DepartmentKey) {
    onChange({
      ...values,
      departments: toggle(values.departments, department),
    });
  }

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-sm font-semibold text-fg">
          {t("facilities.field.modules")}
        </legend>
        <p className="mt-0.5 text-sm text-fg-muted">
          {t("facilities.config.modulesHint")}
          {plan &&
            !plan.includesAllModules &&
            ` ${t("facilities.config.notInPlanHint", { plan: planName })}`}
        </p>
        {errors.modules && (
          <p className="mt-1.5 text-xs text-danger">{errors.modules}</p>
        )}

        {isLoading && <LoadingState label={t("modules.loading")} />}
        {error && <Alert variant="error">{error}</Alert>}

        <div className="mt-4 space-y-6">
          {groupByCategory(modules).map((group) => (
            <div key={group.category}>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-fg-subtle uppercase">
                {categoryName(group.category)}
              </h3>
              <div className="grid gap-3 lg:grid-cols-2">
                {group.modules.map((module) => {
                  const inPlan = isInPlan(module.key);
                  const outOfPlanNote = t("facilities.config.notInPlan", {
                    plan: planName,
                  });
                  return (
                    <ModuleCard
                      key={module.key}
                      module={module}
                      isOn={
                        module.isCore ||
                        (inPlan && values.modules.includes(module.key))
                      }
                      onToggle={(isOn) => toggleModule(module.key, isOn)}
                      disabled={disabled}
                      lockedReason={
                        inPlan ? describeNeededBy(module.key) : outOfPlanNote
                      }
                      footer={
                        inPlan ? describeNeededBy(module.key) : outOfPlanNote
                      }
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-fg">
          {t("facilities.field.departments")}
        </legend>
        <p className="mt-0.5 text-sm text-fg-muted">
          {t("facilities.config.departmentsHint")}
        </p>
        {errors.departments && (
          <p className="mt-1.5 text-xs text-danger">{errors.departments}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {DEPARTMENTS.map((department) => {
            const isChosen = values.departments.includes(department);
            return (
              <button
                key={department}
                type="button"
                aria-pressed={isChosen}
                disabled={disabled}
                onClick={() => toggleDepartment(department)}
                className={
                  isChosen
                    ? "rounded-full border border-primary bg-primary-soft px-3.5 py-1.5 text-sm font-medium text-primary transition disabled:opacity-60"
                    : "rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-fg-muted transition hover:border-fg-subtle hover:text-fg disabled:opacity-60"
                }
              >
                {t(`department.${department}`)}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
