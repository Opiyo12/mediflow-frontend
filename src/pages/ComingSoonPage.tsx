import { Link } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge, Card, PageHeader } from "@/components/ui";
import { useTranslation } from "@/i18n";

export interface ComingSoonPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
  /** What the page will let you do, once it is built. */
  plans: string[];
  /** Optional link to a part of the app that already does some of this today. */
  availableNow?: { text: string; to: string; linkLabel: string };
}

/** A friendly placeholder for a menu item whose page is not built yet. */
export function ComingSoonPage({
  title,
  description,
  icon: Icon,
  plans,
  availableNow,
}: ComingSoonPageProps) {
  const { t } = useTranslation();

  return (
    <>
      <title>{`${title} | MediFlow`}</title>
      <PageHeader title={title} description={description} />

      <Card className="max-w-3xl">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/20">
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div>
            <Badge tone="info">{t("comingSoon.badge")}</Badge>
            <h2 className="mt-2 text-base font-semibold text-fg">
              {t("comingSoon.heading")}
            </h2>
            <ul className="mt-3 space-y-2">
              {plans.map((plan) => (
                <li
                  key={plan}
                  className="flex items-start gap-2 text-sm text-fg-muted"
                >
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {plan}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {availableNow && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/60 px-4 py-3 text-sm">
            <span className="text-fg-muted">{availableNow.text}</span>
            <Link
              to={availableNow.to}
              className="inline-flex items-center gap-1.5 font-medium text-primary hover:text-primary-hover"
            >
              {availableNow.linkLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </Card>
    </>
  );
}
