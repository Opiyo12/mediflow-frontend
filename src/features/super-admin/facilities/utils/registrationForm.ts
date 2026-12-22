import {
  validateEmail,
  validatePhone,
  validateRequired,
} from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import { CORE_MODULE_KEYS } from "@/features/modules";
import type { Translate } from "@/i18n";
import type {
  AdminValues,
  ConfigurationValues,
  DetailsValues,
  PlanValues,
  RegistrationForm,
} from "../types";

/*
  Everything about the "Register facility" form that isn't UI:
  its steps, its starting values and the checks for each step.
*/

// The plan comes before the configuration, because the plan decides which modules can be chosen.
// Each step's name is under facilities.wizard.step.<key>, its hint under facilities.wizard.hint.<key>.
export const REGISTRATION_STEPS = [
  "details",
  "admin",
  "plan",
  "configuration",
  "review",
] as const;

/** The number of each step, so code reads `STEP.plan` instead of a bare 2. */
export const STEP = {
  details: 0,
  admin: 1,
  plan: 2,
  configuration: 3,
  review: 4,
} as const;

export const EMPTY_REGISTRATION_FORM: RegistrationForm = {
  details: {
    name: "",
    registrationNumber: "",
    type: "",
    phone: "",
    email: "",
    street: "",
    city: "",
    region: "",
    country: "",
  },
  admin: { mode: "new", fullName: "", email: "", existingAccount: null },
  // A sensible starting set, so most facilities only need small changes.
  configuration: {
    modules: [...CORE_MODULE_KEYS, "appointments", "queue"],
    departments: ["opd"],
  },
  plan: { plan: "trial", deployment: "cloud", serverUrl: "" },
};

/* ---------- Checks, one function per step ----------
  Each one takes `t` (from useTranslation) so the messages are in the chosen language.
*/

export function validateDetails(
  values: DetailsValues,
  t: Translate,
): FormErrors<DetailsValues> {
  return {
    name: validateRequired(values.name, t("facilities.field.facilityName"), t),
    registrationNumber: validateRequired(
      values.registrationNumber,
      t("facilities.field.registrationNumber"),
      t,
    ),
    type:
      values.type === "" ? t("facilities.validation.typeRequired") : undefined,
    phone: validatePhone(values.phone, t),
    email: validateEmail(values.email, t),
    city: validateRequired(values.city, t("facilities.field.city"), t),
    country: validateRequired(values.country, t("facilities.field.country"), t),
  };
}

export function validateAdmin(
  values: AdminValues,
  t: Translate,
): FormErrors<AdminValues> {
  if (values.mode === "existing") {
    return {
      existingAccount: values.existingAccount
        ? undefined
        : t("facilities.validation.findAccountFirst"),
    };
  }
  return {
    fullName: validateRequired(
      values.fullName,
      t("facilities.field.fullName"),
      t,
    ),
    email: validateEmail(values.email, t),
  };
}

export function validateConfiguration(
  values: ConfigurationValues,
  t: Translate,
): FormErrors<ConfigurationValues> {
  return {
    modules:
      values.modules.length === 0
        ? t("facilities.validation.moduleRequired")
        : undefined,
    departments:
      values.departments.length === 0
        ? t("facilities.validation.departmentRequired")
        : undefined,
  };
}

export function validatePlan(
  values: PlanValues,
  t: Translate,
): FormErrors<PlanValues> {
  const needsServer = values.deployment === "self_hosted";
  return {
    serverUrl:
      needsServer && !values.serverUrl.trim().startsWith("https://")
        ? t("facilities.validation.serverUrl")
        : undefined,
  };
}

/** Checks the given step. The Review step has nothing to check. */
export function validateStep(
  step: number,
  form: RegistrationForm,
  t: Translate,
): Record<string, string | undefined> {
  switch (step) {
    case STEP.details:
      return validateDetails(form.details, t);
    case STEP.admin:
      return validateAdmin(form.admin, t);
    case STEP.plan:
      return validatePlan(form.plan, t);
    case STEP.configuration:
      return validateConfiguration(form.configuration, t);
    default:
      return {};
  }
}
