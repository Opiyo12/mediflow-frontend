import { useTranslation } from "@/i18n";
import { AuthHeading } from "../components/AuthHeading";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";

export function ForgotPasswordPage() {
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t("forgot.pageTitle")} | MediFlow`}</title>
      <AuthHeading title={t("forgot.title")} subtitle={t("forgot.subtitle")} />
      <ForgotPasswordForm />
    </>
  );
}
