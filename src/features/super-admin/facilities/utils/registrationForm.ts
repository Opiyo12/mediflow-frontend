import {
  validateEmail,
  validatePhone,
  validateRequired,
} from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import { CORE_MODULE_KEYS } from "@/features/modules";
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
export const REGISTRATION_STEPS = [
  "Details",
  "Administrator",
  "Plan",
  "Configuration",
  "Review",
];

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
    departments: ["Outpatient (OPD)"],
  },
  plan: { plan: "trial", deployment: "cloud", serverUrl: "" },
};

/* ---------- Checks, one function per step ---------- */

export function validateDetails(
  values: DetailsValues,
): FormErrors<DetailsValues> {
  return {
    name: validateRequired(values.name, "Facility name"),
    registrationNumber: validateRequired(
      values.registrationNumber,
      "Registration number",
    ),
    type: values.type === "" ? "Choose the type of facility." : undefined,
    phone: validatePhone(values.phone),
    email: validateEmail(values.email),
    city: validateRequired(values.city, "City or town"),
    country: validateRequired(values.country, "Country"),
  };
}

export function validateAdmin(values: AdminValues): FormErrors<AdminValues> {
  if (values.mode === "existing") {
    return {
      existingAccount: values.existingAccount
        ? undefined
        : "Find the administrator's account by email first.",
    };
  }
  return {
    fullName: validateRequired(values.fullName, "Full name"),
    email: validateEmail(values.email),
  };
}

export function validateConfiguration(
  values: ConfigurationValues,
): FormErrors<ConfigurationValues> {
  return {
    modules:
      values.modules.length === 0 ? "Choose at least one module." : undefined,
    departments:
      values.departments.length === 0
        ? "Choose at least one department."
        : undefined,
  };
}

export function validatePlan(values: PlanValues): FormErrors<PlanValues> {
  const needsServer = values.deployment === "self_hosted";
  return {
    serverUrl:
      needsServer && !values.serverUrl.trim().startsWith("https://")
        ? "Enter the server address, starting with https://"
        : undefined,
  };
}

/** Checks the given step. The Review step has nothing to check. */
export function validateStep(
  step: number,
  form: RegistrationForm,
): Record<string, string | undefined> {
  switch (step) {
    case STEP.details:
      return validateDetails(form.details);
    case STEP.admin:
      return validateAdmin(form.admin);
    case STEP.plan:
      return validatePlan(form.plan);
    case STEP.configuration:
      return validateConfiguration(form.configuration);
    default:
      return {};
  }
}
