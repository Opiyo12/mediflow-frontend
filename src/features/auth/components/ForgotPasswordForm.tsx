import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, Mail } from "lucide-react";
import { Alert, Button, TextField } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { validateEmail } from "@/lib/validation";
import { authApi } from "../api/authApi";

export function ForgotPasswordForm() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    const error = validateEmail(email, t);
    setEmailError(error);
    if (error) {
      return;
    }

    setIsSubmitting(true);
    try {
      await authApi.requestPasswordReset(email.trim());
      setIsSent(true);
    } catch (requestError) {
      setServerError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  const backToLogin = (
    <Link
      to={ROUTES.login}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {t("forgot.back")}
    </Link>
  );

  // After sending: show a confirmation instead of the form.
  // The message is the same whether or not the account exists (for privacy).
  if (isSent) {
    return (
      <div className="space-y-6">
        <Alert variant="success">
          {t("forgot.sentBefore")} <strong>{email.trim()}</strong>
          {t("forgot.sentAfter")}
        </Alert>
        {backToLogin}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={isSubmitting} className="space-y-5">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <TextField
          id="email"
          name="email"
          type="email"
          label={t("login.email")}
          placeholder={t("login.emailPlaceholder")}
          autoComplete="email"
          autoFocus
          icon={Mail}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setEmailError(undefined);
          }}
          error={emailError}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {isSubmitting ? t("forgot.submitting") : t("forgot.submit")}
        </Button>

        <div className="text-center">{backToLogin}</div>
      </fieldset>
    </form>
  );
}
