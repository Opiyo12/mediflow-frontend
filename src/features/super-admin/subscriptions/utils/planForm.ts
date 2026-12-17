import { CORE_MODULE_KEYS } from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import type {
  Plan,
  PlanChanges,
  PlanKey,
  SupportLevel,
} from "@/features/plans";
import type { TranslationKey } from "@/i18n";

/*
  Everything about the "Edit plan" form that isn't UI:
  its values, its checks, and turning it into the changes to save.
  Number fields are kept as text while typing, so the field can be empty.
*/

export interface PlanFormValues {
  price: string;
  trialDays: string;
  hasStaffLimit: boolean;
  staffLimit: string;
  support: SupportLevel;
  includesAllModules: boolean;
  /** The optional modules ticked (core modules are always included). */
  modules: ModuleKey[];
}

/** For each field with a problem: the translation key of its error message. */
export type PlanFormErrors = Partial<
  Record<"price" | "trialDays" | "staffLimit", TranslationKey>
>;

export function toFormValues(plan: Plan): PlanFormValues {
  return {
    price: String(plan.monthlyPrice),
    trialDays: String(plan.trialDays),
    hasStaffLimit: plan.staffLimit !== null,
    staffLimit: plan.staffLimit === null ? "" : String(plan.staffLimit),
    support: plan.support,
    includesAllModules: plan.includesAllModules,
    modules: plan.modules,
  };
}

function isWholeNumberBetween(text: string, min: number, max: number) {
  const value = Number(text);
  return (
    text.trim() !== "" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

export function validatePlanForm(
  values: PlanFormValues,
  key: PlanKey,
): PlanFormErrors {
  const price = Number(values.price);
  return {
    // The trial is always free, so its price isn't checked.
    price:
      key !== "trial" && !(values.price.trim() !== "" && price > 0)
        ? "plans.form.errorPrice"
        : undefined,
    trialDays:
      key === "trial" && !isWholeNumberBetween(values.trialDays, 7, 90)
        ? "plans.form.errorDays"
        : undefined,
    staffLimit:
      values.hasStaffLimit &&
      !isWholeNumberBetween(values.staffLimit, 1, 100_000)
        ? "plans.form.errorStaff"
        : undefined,
  };
}

/** The form as the changes the API expects. */
export function toPlanChanges(
  values: PlanFormValues,
  key: PlanKey,
): PlanChanges {
  return {
    monthlyPrice: key === "trial" ? 0 : Number(values.price),
    trialDays: key === "trial" ? Number(values.trialDays) : 0,
    staffLimit: values.hasStaffLimit ? Number(values.staffLimit) : null,
    support: values.support,
    includesAllModules: values.includesAllModules,
    modules: values.modules.filter(
      (module) => !CORE_MODULE_KEYS.includes(module),
    ),
  };
}
