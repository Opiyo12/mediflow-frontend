import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  Activity,
  CheckCircle2,
  Hourglass,
  LogIn,
  Siren,
  Stethoscope,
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
import { PaymentHoldChip } from "@/features/facility/billing";
import { getFormalName } from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import {
  BOARD_REFRESH_MS,
  getConsultationUrl,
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
import { CheckInDialog } from "../components/CheckInDialog";
import { needsEmergencyCare } from "../utils/opdFlags";

/** The lanes, in the order a patient moves through them. */
const LANES: { status: VisitStatus; icon: typeof Siren }[] = [
  { status: "awaiting_triage", icon: Hourglass },
  { status: "waiting", icon: Activity },
  { status: "in_treatment", icon: Stethoscope },
];

/** Which confirmation is open, and for which visit. */
type PendingAction =
  | { kind: "consult"; visit: VisitSummary }
  | { kind: "transfer"; visit: VisitSummary }
  | { kind: "left"; visit: VisitSummary };

/**
 * The outpatient department (OPD) waiting list: check-in, triage, then the
 * clinician's consultation. Triaged patients are in priority order, acuity
 * then arrival (BR-OPD-06). A RED or ORANGE patient is flagged and can be
 * moved to Emergency (BR-OPD-07). Reloads itself every 30 seconds.
 */
export function OpdBoardPage() {
  const { t } = useTranslation();
  const { can } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, error, reload } = useApiData(visitsApi.getOpdBoard);
  const [now, setNow] = useState(() => Date.now());
  // "Check in to OPD" (dashboard, new registration, patient record) opens the
  // dialog straight away, with the patient already chosen when one is sent.
  const [checkInRequest] = useState(
    () =>
      location.state as {
        openCheckIn?: boolean;
        checkInPatient?: Patient;
      } | null,
  );
  const [isCheckInOpen, setIsCheckInOpen] = useState(
    () => checkInRequest?.openCheckIn === true && can("opd.create"),
  );
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [notice, setNotice] = useState<{
    text: string;
    visit?: VisitSummary;
  } | null>(() => {
    const state = location.state as {
      triaged?: string;
      signed?: string;
    } | null;
    if (state?.signed) {
      return { text: t("opd.notice.signed", { visitNumber: state.signed }) };
    }
    return state?.triaged
      ? { text: t("emergency.notice.triaged", { visitNumber: state.triaged }) }
      : null;
  });
  const [actionError, setActionError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // Used once: a page refresh must not open the dialog again.
  useEffect(() => {
    if ((location.state as { openCheckIn?: boolean } | null)?.openCheckIn) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      reload();
    }, BOARD_REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const canCreate = can("opd.create");
  const canEdit = can("opd.edit");
  const canConsult = can("opd.approve");

  function ask(action: PendingAction) {
    setActionError("");
    setPending(action);
  }

  /** Runs the confirmed action; a 409 means someone changed the visit first. */
  async function confirm() {
    if (!pending || isBusy) return;
    const { kind, visit } = pending;
    setIsBusy(true);
    setActionError("");
    try {
      if (kind === "consult") {
        await visitsApi.startConsultation(visit.id, visit.updatedAt);
        navigate(getConsultationUrl(visit.id));
        return;
      }
      if (kind === "transfer") {
        await visitsApi.transferToEmergency(visit.id, visit.updatedAt);
        setNotice({
          text: t("opd.notice.transferred", { visitNumber: visit.visitNumber }),
        });
      } else {
        await visitsApi.closeVisit(
          visit.id,
          { outcome: "left_without_being_seen", note: "" },
          visit.updatedAt,
        );
        setNotice({
          text: t("emergency.notice.closed", {
            visitNumber: visit.visitNumber,
          }),
        });
      }
      setPending(null);
      reload();
    } catch (actionFailure) {
      setActionError(
        isConflictError(actionFailure)
          ? t("emergency.error.changedMeanwhile")
          : getErrorMessage(actionFailure),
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

  /** The buttons of one row, by what the person's role allows. */
  function actionsFor(visit: VisitSummary) {
    const isWithClinician = visit.status === "in_treatment";
    return (
      <>
        {canEdit && (
          <ButtonLink
            to={getTriageUrl(visit)}
            size="sm"
            variant={
              visit.status === "awaiting_triage" ? "primary" : "secondary"
            }
          >
            {visit.acuity ? t("emergency.retriage") : t("emergency.triage")}
          </ButtonLink>
        )}
        {canConsult && !isWithClinician && (
          <Button
            size="sm"
            variant={visit.status === "waiting" ? "primary" : "secondary"}
            onClick={() => ask({ kind: "consult", visit })}
            // BR-BIL-03: the consultation waits for the cashier.
            disabled={isBusy || visit.isPaymentHeld}
            title={visit.isPaymentHeld ? t("billing.heldHint") : undefined}
          >
            {t("opd.startConsultation")}
          </Button>
        )}
        {canEdit && isWithClinician && (
          <ButtonLink
            to={getConsultationUrl(visit.id)}
            size="sm"
            variant="secondary"
          >
            {t("opd.openConsultation")}
          </ButtonLink>
        )}
        {canEdit && data?.canTransfer && (
          <Button
            size="sm"
            variant={needsEmergencyCare(visit) ? "danger" : "ghost"}
            onClick={() => ask({ kind: "transfer", visit })}
            disabled={isBusy}
          >
            {t("opd.transfer")}
          </Button>
        )}
        {canEdit && !isWithClinician && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => ask({ kind: "left", visit })}
            disabled={isBusy}
          >
            {t("opd.leftWithoutBeingSeen")}
          </Button>
        )}
      </>
    );
  }

  const confirmText =
    pending &&
    {
      consult: {
        title: t("opd.startConsultation"),
        message: pending.visit.acuity
          ? t("opd.consult.message", {
              name: getFormalName(pending.visit.patient),
            })
          : t("opd.consult.notTriaged", {
              name: getFormalName(pending.visit.patient),
            }),
        label: t("opd.startConsultation"),
      },
      transfer: {
        title: t("opd.transfer"),
        message: t("opd.transferConfirm", {
          name: getFormalName(pending.visit.patient),
          visitNumber: pending.visit.visitNumber,
        }),
        label: t("opd.transfer"),
      },
      left: {
        title: t("opd.leftWithoutBeingSeen"),
        message: t("opd.leftConfirm", {
          name: getFormalName(pending.visit.patient),
          visitNumber: pending.visit.visitNumber,
        }),
        label: t("opd.leftWithoutBeingSeen"),
      },
    }[pending.kind];

  return (
    <>
      <title>{`${t("opd.title")} | MediFlow`}</title>
      <PageHeader
        title={t("opd.title")}
        description={t("opd.description")}
        actions={
          canCreate && (
            <Button onClick={() => setIsCheckInOpen(true)}>
              <LogIn className="size-4" aria-hidden="true" />
              {t("opd.checkIn.button")}
            </Button>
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

        {!data && !error && <LoadingState label={t("opd.loading")} />}

        {data &&
          LANES.map((lane) => {
            const laneVisits = visits.filter(
              (visit) => visit.status === lane.status,
            );
            return (
              <Card
                key={lane.status}
                title={`${t(`emergency.lane.${lane.status}`)} (${laneVisits.length})`}
                description={t(`opd.lane.${lane.status}Hint`)}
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
                        actions={actionsFor(visit)}
                      >
                        <VisitChips visit={visit} />
                      </VisitRow>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
      </div>

      <CheckInDialog
        isOpen={isCheckInOpen}
        initialPatient={checkInRequest?.checkInPatient ?? null}
        onClose={() => setIsCheckInOpen(false)}
        onCheckedIn={(visit) => {
          setIsCheckInOpen(false);
          setNotice({
            text: t("opd.notice.checkedIn", {
              name: getFormalName(visit.patient),
              visitNumber: visit.visitNumber,
            }),
            visit,
          });
          setNow(Date.now());
          reload();
        }}
      />
      <ConfirmDialog
        isOpen={pending !== null}
        title={confirmText?.title ?? ""}
        message={confirmText?.message}
        confirmLabel={confirmText?.label ?? ""}
        tone={pending?.kind === "consult" ? "primary" : "danger"}
        isLoading={isBusy}
        error={actionError}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </>
  );
}

/** Clinic, follow-up, and the flags a clinician must not miss. */
function VisitChips({ visit }: { visit: VisitSummary }) {
  const { t } = useTranslation();
  const chip = "rounded-full px-2 py-0.5 text-xs font-medium";
  return (
    <>
      {visit.clinic && (
        <span className={`${chip} bg-muted text-fg-muted`}>
          {t(`opd.clinic.${visit.clinic}`)}
        </span>
      )}
      {visit.isPaymentHeld && <PaymentHoldChip />}
      {visit.isFollowUp && (
        <span className={`${chip} bg-info-soft text-info`}>
          {t("opd.visitKind.followUp")}
        </span>
      )}
      {needsEmergencyCare(visit) && (
        <span
          className={`${chip} inline-flex items-center gap-1 bg-danger-soft text-danger`}
        >
          <Siren className="size-3" aria-hidden="true" />
          {t("opd.flag.emergency")}
        </span>
      )}
      {visit.status === "in_treatment" && visit.acuity === null && (
        <span className={`${chip} bg-warning-soft text-warning`}>
          {t("opd.flag.notTriaged")}
        </span>
      )}
    </>
  );
}
