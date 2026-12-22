import { USE_MOCK_API } from "@/config/env";
import { useTranslation } from "@/i18n";
import { AuthHeading } from "../components/AuthHeading";
import { DemoAccountsNote } from "../components/DemoAccountsNote";
import { LoginForm } from "../components/LoginForm";

export function LoginPage() {
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t("login.pageTitle")} | MediFlow`}</title>
      <AuthHeading
        title={
          <>
            {t("login.title")} <span className="text-primary">MediFlow</span>
          </>
        }
        subtitle={t("login.subtitle")}
      />

      <LoginForm />

      <p className="mt-8 text-center text-xs text-fg-muted">
        {t("login.noAccount")}
      </p>

      {/* Only shown while the mock API is on (see .env files). */}
      {USE_MOCK_API && <DemoAccountsNote />}
    </>
  );
}
