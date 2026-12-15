/**
 * Shared form validation helpers, reusable by every module
 * (login, facilities, patient registration, suppliers, ...).
 * Each helper returns an error message, or `undefined` when the value is valid.
 */

/** An error message per form field, e.g. { email: "Email is required." } */
export type FormErrors<TValues> = Partial<Record<keyof TValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s-]{7,20}$/;

export function validateRequired(
  value: string,
  fieldName: string,
): string | undefined {
  if (value.trim() === "") {
    return `${fieldName} is required.`;
  }
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  if (email.trim() === "") {
    return "Email is required.";
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export function validatePhone(phone: string): string | undefined {
  if (phone.trim() === "") {
    return "Phone number is required.";
  }
  if (!PHONE_PATTERN.test(phone.trim())) {
    return "Enter a valid phone number.";
  }
  return undefined;
}

/** True when the errors object contains at least one message. */
export function hasErrors<TValues>(errors: FormErrors<TValues>): boolean {
  return Object.values(errors).some(Boolean);
}
