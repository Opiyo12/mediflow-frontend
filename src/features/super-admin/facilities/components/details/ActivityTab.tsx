import { Link } from "react-router";
import { History, ScrollText } from "lucide-react";
import {
  Alert,
  Card,
  EmptyState,
  getButtonClasses,
  LoadingState,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { facilitiesApi } from "../../api/facilitiesApi";
import type { Facility } from "../../types";

/** A timeline of what happened to the facility, newest first. */
export function ActivityTab({ facility }: { facility: Facility }) {
  const { t, language } = useTranslation();
  // `facility` as a dependency: the history reloads after every change.
  const {
    data: events,
    isLoading,
    error,
  } = useApiData(
    () => facilitiesApi.getFacilityActivity(facility.id),
    [facility],
  );

  if (isLoading && !events)
    return <LoadingState label={t("facilities.activity.loading")} />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!events) return null;

  return (
    <Card
      title={t("facilities.activity.title")}
      description={t("facilities.activity.description")}
      actions={
        <Link
          to={`${ROUTES.auditLogs}?facility=${facility.id}`}
          className={getButtonClasses("secondary", false, "sm")}
        >
          <ScrollText className="size-4" aria-hidden="true" />
          {t("audit.openForFacility")}
        </Link>
      }
    >
      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title={t("facilities.activity.emptyTitle")}
          description={t("facilities.activity.emptyDescription")}
        />
      ) : (
        <ol className="relative ml-2 border-l border-line">
          {events.map((event, index) => (
            <li
              key={event.id}
              className="relative pb-6 pl-6 last:pb-0 motion-safe:animate-slide-up"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              {/* The dot on the line. The newest event is highlighted. */}
              <span
                className={
                  index === 0
                    ? "absolute top-1 -left-[7px] size-3.5 rounded-full border-2 border-surface bg-primary"
                    : "absolute top-1 -left-[5px] size-2.5 rounded-full bg-line"
                }
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-fg">{event.message}</p>
              <p className="mt-0.5 text-xs text-fg-muted">
                {event.actorName} ·{" "}
                {formatDateTimeIn(event.createdAt, language)}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
