import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Plus,
  Siren,
  TestTube,
} from "lucide-react";
import {
  Alert,
  Button,
  Card,
  FilterTabs,
  LoadingState,
  PageHeader,
  StatCard,
} from "@/components/ui";
import { PaymentHoldChip } from "@/features/facility/billing";
import { getFormalName, usePatientText } from "@/features/facility/patients";
import { BOARD_REFRESH_MS, useWaitText } from "@/features/facility/visits";
import type { VisitSummary } from "@/features/facility/visits";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { laboratoryApi } from "../api/laboratoryApi";
import { LabStatusBadge, PriorityBadge } from "../components/LabBadges";
import { RequestTestsDialog } from "../components/RequestTestsDialog";
import { VisitLabDialog } from "../components/VisitLabDialog";
import { useLabText } from "../hooks/useLabText";
import { isLate, TURNAROUND_MINUTES } from "../labRules";
import type { LabOrderStatus, LabOrderSummary } from "../types";
import { getLabOrderUrl } from "../utils/labLinks";

type WorklistTab = "pending" | LabOrderStatus;

/**
 * The laboratory's worklist (BR-LAB-03): every test not yet released, STAT
 * first, then urgent, then routine, oldest first. A test past its turnaround
 * target is flagged as late. Reloads itself every 30 seconds.
 * Clinicians (laboratory.create) request tests from here too: they choose
 * the patient's open visit, then the tests.
 */
export function LabWorklistPage() {
  const { t } = useTranslation();
  const { data, error, reload } = useApiData(laboratoryApi.getWorklist);
  const [tab, setTab] = useState<WorklistTab>("pending");
  const [now, setNow] = useState(() => Date.now());
  const { can } = useWorkspace();
  // Only a visit's clinician may order (BR-LAB-01): not laboratory staff.
  const canRequest =
    can("laboratory.create") && (can("opd.approve") || can("emergency.edit"));
  const isLabStaff = can("laboratory.edit");
  const [isPicking, setIsPicking] = useState(false);
  const [visit, setVisit] = useState<VisitSummary | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      reload();
    }, BOARD_REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const pending = data?.pending ?? [];
  const count = (status: LabOrderStatus) =>
    pending.filter((order) => order.status === status).length;
  const late = pending.filter((order) => isLate(order, now)).length;

  const shown =
    tab === "released"
      ? (data?.releasedToday ?? [])
      : tab === "pending"
        ? pending
        : pending.filter((order) => order.status === tab);

  return (
    <>
      <title>{`${t("lab.title")} | MediFlow`}</title>
      <PageHeader
        title={t("lab.title")}
        description={t("lab.description")}
        actions={
          canRequest && (
            <Button onClick={() => setIsPicking(true)}>
              <Plus className="size-4" aria-hidden="true" />
              {t("lab.request.button")}
            </Button>
          )
        }
      />

      <div className="space-y-6">
        {error && <Alert variant="error">{error}</Alert>}
        {canRequest && !isLabStaff && (
          <Alert variant="info">{t("lab.request.whereHint")}</Alert>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label={t("lab.stats.ordered")}
            value={count("ordered")}
            icon={TestTube}
            tone="warning"
          />
          <StatCard
            label={t("lab.stats.collected")}
            value={count("collected")}
            icon={FlaskConical}
            tone="primary"
          />
          <StatCard
            label={t("lab.stats.resulted")}
            value={count("resulted")}
            icon={ClipboardCheck}
            tone="primary"
          />
          <StatCard
            label={t("lab.stats.late")}
            value={late}
            icon={Siren}
            tone={late > 0 ? "danger" : "neutral"}
            hint={t("lab.stats.lateHint", {
              stat: TURNAROUND_MINUTES.stat / 60,
              urgent: TURNAROUND_MINUTES.urgent / 60,
              routine: TURNAROUND_MINUTES.routine / 60,
            })}
          />
        </div>

        <FilterTabs
          label={t("lab.filter.label")}
          value={tab}
          onChange={setTab}
          tabs={[
            {
              value: "pending",
              label: t("lab.filter.pending"),
              count: pending.length,
            },
            {
              value: "ordered",
              label: t("lab.stats.ordered"),
              count: count("ordered"),
            },
            {
              value: "collected",
              label: t("lab.stats.collected"),
              count: count("collected"),
            },
            {
              value: "resulted",
              label: t("lab.stats.resulted"),
              count: count("resulted"),
            },
            {
              value: "released",
              label: t("lab.filter.releasedToday"),
              count: data?.releasedToday.length ?? 0,
            },
          ]}
        />

        {!data && !error && <LoadingState label={t("lab.loading")} />}

        {data && (
          <Card padded={false}>
            {shown.length === 0 ? (
              <p className="flex items-center gap-2 px-5 py-4 text-sm text-fg-muted">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {t("lab.worklist.empty")}
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {shown.map((order) => (
                  <WorklistRow key={order.id} order={order} now={now} />
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>

      <RequestTestsDialog
        isOpen={isPicking}
        onClose={() => setIsPicking(false)}
        onPick={(picked) => {
          setIsPicking(false);
          setVisit(picked);
        }}
      />
      <VisitLabDialog
        visit={visit}
        onClose={() => {
          setVisit(null);
          reload();
        }}
      />
    </>
  );
}

/** One test: priority, test, patient, accession number, waiting time. */
function WorklistRow({ order, now }: { order: LabOrderSummary; now: number }) {
  const { t } = useTranslation();
  const { testName } = useLabText();
  const { ageAndSex } = usePatientText();
  const waitText = useWaitText();
  const minutes = Math.max(
    0,
    Math.floor((now - new Date(order.orderedAt).getTime()) / 60_000),
  );
  const isOrderLate = isLate(order, now);

  return (
    <li data-lab-order={order.id}>
      <Link
        to={getLabOrderUrl(order.id)}
        className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
      >
        <PriorityBadge priority={order.priority} />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-fg">{testName(order.testCode)}</p>
          <p className="truncate text-sm text-fg-muted">
            {getFormalName(order.patient)} · {order.patient.mrn} ·{" "}
            {ageAndSex(order.patient)}
          </p>
        </div>
        <div className="text-right text-xs text-fg-muted">
          <p className="font-mono">
            {order.specimen?.accessionNumber ?? order.visitNumber}
          </p>
          {order.status !== "released" && (
            <p
              className={cn(
                "inline-flex items-center gap-1",
                isOrderLate && "font-semibold text-danger",
              )}
            >
              {isOrderLate && <Siren className="size-3" aria-hidden="true" />}
              {isOrderLate
                ? t("lab.worklist.late", { wait: waitText(minutes) })
                : t("lab.worklist.waiting", { wait: waitText(minutes) })}
            </p>
          )}
        </div>
        {order.isPaymentHeld && <PaymentHoldChip />}
        <LabStatusBadge order={order} />
      </Link>
    </li>
  );
}
