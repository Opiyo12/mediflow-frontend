import { useEffect } from "react";
import {
  ClipboardList,
  Clock,
  Search,
  Siren,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { Alert, ButtonLink, Card, StatCard } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { frontDeskApi } from "../api/frontDeskApi";

/** The numbers are refreshed this often, like the department boards. */
const REFRESH_MS = 60_000;

/**
 * "Front desk today" on the dashboard, for staff who can view patient
 * registration: today's numbers, then the actions reception uses most.
 * Each number opens the page behind it.
 */
export function FrontDeskPanel() {
  const { t } = useTranslation();
  const { can, hasModule } = useWorkspace();
  const { data, error, reload } = useApiData(frontDeskApi.getFrontDeskStats);

  useEffect(() => {
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const hasOpd = hasModule("opd") && can("opd.view");
  const hasEmergency = hasModule("emergency") && can("emergency.view");
  /** "—" while loading, so the cards keep their place. */
  const show = (value: number | undefined) => value ?? "—";

  return (
    <Card title={t("frontDesk.title")} description={t("frontDesk.description")}>
      <div className="space-y-5">
        {error && <Alert variant="error">{error}</Alert>}
        {data && data.infectionAlertsOpen > 0 && (
          <Alert variant="warning">
            {t("frontDesk.infectionAlerts", {
              count: data.infectionAlertsOpen,
            })}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={t("frontDesk.registered")}
            value={show(data?.registeredPatients)}
            icon={UsersRound}
            hint={
              data
                ? data.temporaryRecords > 0
                  ? t("frontDesk.registeredHint", {
                      count: data.temporaryRecords,
                    })
                  : t("frontDesk.registeredHintNone")
                : undefined
            }
            tone={data && data.temporaryRecords > 0 ? "warning" : "primary"}
            to={ROUTES.patients}
          />
          <StatCard
            label={t("frontDesk.newToday")}
            value={show(data?.newRegistrationsToday)}
            icon={UserPlus}
            hint={t("frontDesk.newTodayHint")}
            tone="success"
            to={ROUTES.patients}
          />
          {hasOpd ? (
            <StatCard
              label={t("frontDesk.opdToday")}
              value={show(data?.opdVisitsToday)}
              icon={ClipboardList}
              hint={
                data && hasEmergency
                  ? t("frontDesk.opdTodayHint", {
                      count: data.emergencyVisitsToday,
                    })
                  : undefined
              }
              tone="neutral"
              to={ROUTES.opd}
            />
          ) : (
            hasEmergency && (
              <StatCard
                label={t("frontDesk.emergencyToday")}
                value={show(data?.emergencyVisitsToday)}
                icon={Siren}
                tone="neutral"
                to={ROUTES.emergency}
              />
            )
          )}
          {(hasOpd || hasEmergency) && (
            <StatCard
              label={t("frontDesk.awaitingTriage")}
              value={show(data?.awaitingTriage)}
              icon={Clock}
              hint={t("frontDesk.awaitingTriageHint")}
              tone={data && data.awaitingTriage > 0 ? "warning" : "neutral"}
              to={hasOpd ? ROUTES.opd : ROUTES.emergency}
            />
          )}
        </div>

        <div>
          <h3 className="mb-2 text-sm font-medium text-fg">
            {t("frontDesk.actions")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {can("registration.create") && (
              <ButtonLink to={ROUTES.newPatient}>
                <UserPlus className="size-4" aria-hidden="true" />
                {t("frontDesk.action.register")}
              </ButtonLink>
            )}
            <ButtonLink to={ROUTES.patients} variant="secondary">
              <Search className="size-4" aria-hidden="true" />
              {t("frontDesk.action.find")}
            </ButtonLink>
            {hasOpd && can("opd.create") && (
              <ButtonLink
                to={ROUTES.opd}
                state={{ openCheckIn: true }}
                variant="secondary"
              >
                <ClipboardList className="size-4" aria-hidden="true" />
                {t("frontDesk.action.checkIn")}
              </ButtonLink>
            )}
            {hasEmergency && can("emergency.create") && (
              <ButtonLink
                to={ROUTES.emergency}
                state={{ openQuickRegister: true }}
                variant="danger"
              >
                <Siren className="size-4" aria-hidden="true" />
                {t("frontDesk.action.quickEmergency")}
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
