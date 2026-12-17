import { Alert, LoadingState } from "@/components/ui";
import {
  getModulesNeeding,
  groupByCategory,
  ModuleCard,
  useAvailableModules,
  withRequiredModules,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import { isModuleInPlan } from "@/features/plans";
import type { Plan } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { DEPARTMENTS } from "../constants";
import type { ConfigurationValues } from "../types";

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
    const neededBy = getModulesNeeding(key, values.modules);
    if (neededBy.length === 0) return undefined;
    const names = neededBy.map((module) => module.label).join(", ");
    return `${names} ${neededBy.length === 1 ? "needs" : "need"} it`;
  }

  function toggleDepartment(department: string) {
    onChange({
      ...values,
      departments: toggle(values.departments, department),
    });
  }

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-sm font-semibold text-fg">Modules</legend>
        <p className="mt-0.5 text-sm text-fg-muted">
          The parts of MediFlow this facility will use. Core modules are always
          on.
          {plan &&
            !plan.includesAllModules &&
            ` Modules marked “Not in the ${planName} plan” need a bigger plan.`}
        </p>
        {errors.modules && (
          <p className="mt-1.5 text-xs text-danger">{errors.modules}</p>
        )}

        {isLoading && <LoadingState label="Loading modules…" />}
        {error && <Alert variant="error">{error}</Alert>}

        <div className="mt-4 space-y-6">
          {groupByCategory(modules).map((group) => (
            <div key={group.category}>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-fg-subtle uppercase">
                {group.label}
              </h3>
              <div className="grid gap-3 lg:grid-cols-2">
                {group.modules.map((module) => {
                  const inPlan = isInPlan(module.key);
                  const outOfPlanNote = `Not in the ${planName} plan`;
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
        <legend className="text-sm font-semibold text-fg">Departments</legend>
        <p className="mt-0.5 text-sm text-fg-muted">
          Used to organise staff and patient queues.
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
                {department}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
