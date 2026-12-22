import type { Translate } from "@/i18n";

/**
 * Shared form validation helpers, reusable by every module
 * (login, facilities, patient registration, suppliers, ...).
 * Each helper returns an error message in the chosen language,
 * or `undefined` when the value is valid. Pass it `t` from useTranslation().
 */

/** An error message per form field, e.g. { email: "Email is required." } */
export type FormErrors<TValues> = Partial<Record<keyof TValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s-]{7,20}$/;

/** validateRequired("", "City", t) -> "City is required." */
export function validateRequired(
  value: string,
  fieldName: string,
  t: Translate,
): string | undefined {
  if (value.trim() === "") {
    return t("validation.required", { field: fieldName });
  }
  return undefined;
}

export function validateEmail(email: string, t: Translate): string | undefined {
  if (email.trim() === "") {
    return t("validation.emailRequired");
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return t("validation.emailInvalid");
  }
  return undefined;
}

export function validatePhone(phone: string, t: Translate): string | undefined {
  if (phone.trim() === "") {
    return t("validation.phoneRequired");
  }
  if (!PHONE_PATTERN.test(phone.trim())) {
    return t("validation.phoneInvalid");
  }
  return undefined;
}

/** True when the errors object contains at least one message. */
export function hasErrors<TValues>(errors: FormErrors<TValues>): boolean {
  return Object.values(errors).some(Boolean);
}
