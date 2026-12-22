import { Link } from "react-router";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "@/i18n";

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center motion-safe:animate-fade-in">
      <title>{`${t("notFound.pageTitle")} | MediFlow`}</title>

      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-fg">
        {t("notFound.title")}
      </h1>
      <p className="mt-2 text-fg-muted">{t("notFound.description")}</p>
      <Link
        to={ROUTES.home}
        className="mt-6 text-sm font-medium text-primary hover:text-primary-hover hover:underline"
      >
        {t("notFound.home")}
      </Link>
    </main>
  );
}
