import { Link } from "react-router";
import { ChevronRight, PartyPopper } from "lucide-react";
import { Card } from "@/components/ui";
import {
  formatLocation,
  getFacilityUrl,
} from "@/features/super-admin/facilities";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { formatDateIn } from "@/lib/format";

/** Facilities registered but not yet activated: the super admin's to-do list. */
export function PendingActivationList({
  facilities,
}: {
  facilities: Facility[];
}) {
  const { t, language } = useTranslation();
  const pending = facilities.filter(
    (facility) => facility.status === "pending",
  );

  return (
    <Card title={t("dashboard.pending.title")} padded={false}>
      {pending.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-6 text-sm text-fg-muted">
          <PartyPopper className="size-5 text-success" aria-hidden="true" />
          {t("dashboard.pending.none")}
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {pending.map((facility) => (
            <li key={facility.id}>
              <Link
                to={getFacilityUrl(facility.id)}
                className="group flex items-center gap-3 px-5 py-3.5 transition hover:bg-muted/50"
              >
                <span
                  className="size-2 shrink-0 rounded-full bg-warning"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg">
                    {facility.name}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {formatLocation(facility.address)} ·{" "}
                    {t("dashboard.pending.registered", {
                      date: formatDateIn(facility.createdAt, language),
                    })}
                  </p>
                </div>
                <ChevronRight
                  className="size-4 text-fg-subtle transition group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
