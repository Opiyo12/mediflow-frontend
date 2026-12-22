import type { Translate } from "@/i18n";
import { validateEmail } from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import type { LoginCredentials } from "../types";

/** Checks the login form and returns an error message for each invalid field. */
export function validateLoginForm(
  values: LoginCredentials,
  t: Translate,
): FormErrors<LoginCredentials> {
  const errors: FormErrors<LoginCredentials> = {};

  const emailError = validateEmail(values.email, t);
  if (emailError) {
    errors.email = emailError;
  }

  if (values.password === "") {
    errors.password = t("login.passwordRequired");
  }

  return errors;
}
