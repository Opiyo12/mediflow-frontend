import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Mail } from "lucide-react";
import {
  Alert,
  Button,
  Checkbox,
  PasswordField,
  TextField,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import { useAuth } from "../hooks/useAuth";
import type { LoginCredentials } from "../types";
import { validateLoginForm } from "../utils/validateLoginForm";

const INITIAL_VALUES: LoginCredentials = {
  email: "",
  password: "",
  rememberMe: false,
};

export function LoginForm() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors<LoginCredentials>>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The page the user tried to open before being sent to login (see ProtectedRoute).
  const redirectTo: string = location.state?.from ?? ROUTES.home;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target;

    setValues({ ...values, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: undefined }); // clear the field's error while typing
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    // 1. Check the form before calling the server.
    const validationErrors = validateLoginForm(values, t);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      return;
    }

    // 2. Try to sign in.
    setIsSubmitting(true);
    try {
      await login(values);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Disabling the fieldset disables every input inside it while signing in. */}
      <fieldset disabled={isSubmitting} className="space-y-5">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <TextField
          id="email"
          name="email"
          type="email"
          label={t("login.email")}
          placeholder={t("login.emailPlaceholder")}
          autoComplete="username"
          autoFocus
          icon={Mail}
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordField
          id="password"
          name="password"
          label={t("login.password")}
          placeholder={t("login.passwordPlaceholder")}
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />

        <div className="flex items-center justify-between">
          <Checkbox
            id="rememberMe"
            name="rememberMe"
            label={t("login.rememberMe")}
            checked={values.rememberMe}
            onChange={handleChange}
          />
          <Link
            to={ROUTES.forgotPassword}
            className="text-sm font-medium text-primary hover:text-primary-hover hover:underline"
          >
            {t("login.forgot")}
          </Link>
        </div>

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {isSubmitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </fieldset>
    </form>
  );
}
