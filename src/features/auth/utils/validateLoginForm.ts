import { validateEmail } from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import type { LoginCredentials } from "../types";

/** Checks the login form and returns an error message for each invalid field. */
export function validateLoginForm(
  values: LoginCredentials,
): FormErrors<LoginCredentials> {
  const errors: FormErrors<LoginCredentials> = {};

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (values.password === "") {
    errors.password = "Password is required.";
  }

  return errors;
}
