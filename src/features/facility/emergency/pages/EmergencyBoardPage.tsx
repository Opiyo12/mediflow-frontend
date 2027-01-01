import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  Activity,
  CheckCircle2,
  FlaskConical,
  Hourglass,
  Siren,
  Stethoscope,
  UserSearch,
} from "lucide-react";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  LoadingState,
  PageHeader,
  StatCard,
} from "@/components/ui";
import { VisitLabDialog } from "@/features/facility/laboratory";
import { getFormalName } from "@/features/facility/patients";
import {
  BOARD_REFRESH_MS,
  getTriageUrl,
  isOverdue,
  VisitRow,
  visitsApi,
} from "@/features/facility/visits";
import type { VisitStatus, VisitSummary } from "@/features/facility/visits";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { CloseVisitDialog } from "../components/CloseVisitDialog";
import { QuickRegisterDialog } from "../components/QuickRegisterDialog";
import { StartVisitDialog } from "../components/StartVisitDialog";

/** The board's lanes, in the order a patient moves through them (BR-EMG-06). */
const LANES: { status: VisitStatus; icon: typeof Siren }[] = [
  { status: "awaiting_triage", icon: Hourglass },
  { status: "waiting", icon: Activity },
  { status: "in_treatment", icon: Stethoscope },
];

/**
 * The Emergency department board: who is here, how urgent, and how long they
 * have waited. Triaged patients are sorted by acuity first, then arrival, so a
 * RED patient is always on top (BR-TRI-08). Reloads itself every 30 seconds.
 */
export function EmergencyBoardPage() {
  const { t } = useTranslation();
  const { can, hasModule } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, error, reload } = useApiData(visitsApi.getEmergencyBoard);
  const [now, setNow] = useState(() => Date.now());
  // "Emergency quick registration" on the dashboard opens the dialog straight away.
  const [isQuickOpen, setIsQuickOpen] = useState(
    () =>
      (location.state as { openQuickRegister?: boolean } | null)
        ?.openQuickRegister === true && can("emergency.create"),
  );
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [toTreat, setToTreat] = useState<VisitSummary | null>(null);
  const [toClose, setToClose] = useState<VisitSummary | null>(null);
  const [notice, setNotice] = useState<{
    text: string;
    visit?: VisitSummary;
  } | null>(() => {
    const triaged = (location.state as { triaged?: string } | null)?.triaged;
    return triaged
      ? { text: t("emergency.notice.triaged", { visitNumber: triaged }) }
      : null;
  });
  const [actionError, setActionError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // Used once: a page refresh must not open the dialog again.
  useEffect(() => {
    const state = location.state as { openQuickRegister?: boolean } | null;
    if (state?.openQuickRegister) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  // Keep the list and the waiting times fresh.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      reload();
    }, BOARD_REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const canCreate = can("emergency.create");
  const canEdit = can("emergency.edit");
  // Emergency clinicians request laboratory tests from the board (BR-LAB-01).
  const canOrderTests = hasModule("laboratory") && can("laboratory.create");
  const [labVisit, setLabVisit] = useState<VisitSummary | null>(null);

  function added(visit: VisitSummary) {
    setIsQuickOpen(false);
    setIsStartOpen(false);
    setNotice({
      text: t("emergency.notice.added", {
        name: getFormalName(visit.patient),
        visitNumber: visit.visitNumber,
      }),
      visit,
    });
    setNow(Date.now());
    reload();
  }

  async function startTreatment() {
    if (!toTreat || isBusy) return;
    setIsBusy(true);
    setActionError("");
    try {
      await visitsApi.startTreatment(toTreat.id, toTreat.updatedAt);
      setToTreat(null);
      reload();
    } catch (startError) {
      setActionError(
        isConflictError(startError)
          ? t("emergency.error.changedMeanwhile")
          : getErrorMessage(startError),
      );
      reload();
    } finally {
      setIsBusy(false);
    }
  }

  const visits = data?.visits ?? [];
  const count = (status: VisitStatus) =>
    visits.filter((visit) => visit.status === status).length;
  const overdue = visits.filter((visit) => isOverdue(visit, now)).length;

  return (
    <>
      <title>{`${t("emergency.title")} | MediFlow`}</title>
      <PageHeader
        title={t("emergency.title")}
        description={t("emergency.description")}
        actions={
          canCreate && (
            <>
              <Button variant="secondary" onClick={() => setIsStartOpen(true)}>
                <UserSearch className="size-4" aria-hidden="true" />
                {t("emergency.start.button")}
              </Button>
              <Button variant="danger" onClick={() => setIsQuickOpen(true)}>
                <Siren className="size-4" aria-hidden="true" />
                {t("emergency.quick.button")}
              </Button>
            </>
          )
        }
      />

      <div className="space-y-6">
        {notice && (
          <Alert variant="success">
            {notice.text}{" "}
            {notice.visit && canEdit && (
              <Link
                to={getTriageUrl(notice.visit)}
                className="font-semibold underline"
              >
                {t("emergency.notice.triageNow")}
              </Link>
            )}
          </Alert>
        )}
        {error && <Alert variant="error">{error}</Alert>}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label={t("emergency.lane.awaiting_triage")}
            value={count("awaiting_triage")}
            icon={Hourglass}
            tone="warning"
          />
          <StatCard
            label={t("emergency.lane.waiting")}
            value={count("waiting")}
            icon={Activity}
            tone="primary"
          />
          <StatCard
            label={t("emergency.stats.overdue")}
            value={overdue}
            icon={Siren}
            tone={overdue > 0 ? "danger" : "neutral"}
          />
          <StatCard
            label={t("emergency.stats.closedToday")}
            value={data?.closedToday ?? 0}
            icon={CheckCircle2}
            tone="success"
          />
        </div>

        {!data && !error && <LoadingState label={t("emergency.loading")} />}

        {data &&
          LANES.map((lane) => {
            const laneVisits = visits.filter(
              (visit) => visit.status === lane.status,
            );
            return (
              <Card
                key={lane.status}
                title={`${t(`emergency.lane.${lane.status}`)} (${laneVisits.length})`}
                description={t(`emergency.lane.${lane.status}Hint`)}
                padded={false}
              >
                {laneVisits.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-fg-muted">
                    {t("emergency.lane.empty")}
                  </p>
                ) : (
                  <ul className="divide-y divide-line">
                    {laneVisits.map((visit) => (
                      <VisitRow
                        key={visit.id}
                        visit={visit}
                        now={now}
                        actions={
                          canEdit && (
                            <>
                              <ButtonLink
                                to={getTriageUrl(visit)}
                                size="sm"
                                variant={
                                  visit.status === "awaiting_triage"
                                    ? "primary"
                                    : "secondary"
                                }
                              >
                                {visit.acuity
                                  ? t("emergency.retriage")
                                  : t("emergency.triage")}
                              </ButtonLink>
                              {visit.status !== "in_treatment" && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => {
                                    setActionError("");
                                    setToTreat(visit);
                                  }}
                                  disabled={isBusy}
                                >
                                  {t("emergency.startTreatment")}
                                </Button>
                              )}
                              {canOrderTests && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => setLabVisit(visit)}
                                >
                                  <FlaskConical
                                    className="size-4"
                                    aria-hidden="true"
                                  />
                                  {t("emergency.labTests")}
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setToClose(visit)}
                                disabled={isBusy}
                              >
                                {t("emergency.closeVisit")}
                              </Button>
                            </>
                          )
                        }
                      />
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
      </div>

      <QuickRegisterDialog
        isOpen={isQuickOpen}
        onClose={() => setIsQuickOpen(false)}
        onRegistered={added}
      />
      <StartVisitDialog
        isOpen={isStartOpen}
        onClose={() => setIsStartOpen(false)}
        onStarted={added}
      />
      <ConfirmDialog
        isOpen={toTreat !== null}
        title={t("emergency.treat.title")}
        message={
          toTreat &&
          (toTreat.acuity
            ? t("emergency.treat.message", {
                name: getFormalName(toTreat.patient),
              })
            : t("emergency.treat.notTriaged", {
                name: getFormalName(toTreat.patient),
              }))
        }
        confirmLabel={t("emergency.startTreatment")}
        isLoading={isBusy}
        error={actionError}
        onConfirm={startTreatment}
        onClose={() => setToTreat(null)}
      />
      <CloseVisitDialog
        visit={toClose}
        onClose={() => setToClose(null)}
        onClosed={(visit) => {
          setToClose(null);
          setNotice({
            text: t("emergency.notice.closed", {
              visitNumber: visit.visitNumber,
            }),
          });
          reload();
        }}
      />
      <VisitLabDialog visit={labVisit} onClose={() => setLabVisit(null)} />
    </>
  );
}
