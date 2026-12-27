import { useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { Alert, Badge, LoadingState, Modal, TextField } from "@/components/ui";
import { getFormalName, matchesSearch } from "@/features/facility/patients";
import { visitsApi } from "@/features/facility/visits";
import type { VisitSummary } from "@/features/facility/visits";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";

/**
 * Step 1 of requesting tests from the Laboratory page: choose the patient's
 * open visit. Tests always belong to a visit (BR-LAB-01), so only visits
 * the person may order for are listed: outpatient visits for a clinician
 * who signs consultations (opd.approve), emergency visits for emergency
 * clinicians (emergency.edit).
 */
export function RequestTestsDialog({
  isOpen,
  onClose,
  onPick,
}: {
  isOpen: boolean;
  onClose: () => void;
  onPick: (visit: VisitSummary) => void;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");

  return (
    <Modal
      isOpen={isOpen}
      size="lg"
      title={t("lab.request.title")}
      onClose={() => {
        setSearch("");
        onClose();
      }}
    >
      <div className="space-y-4 pt-2">
        <p className="text-sm text-fg-muted">{t("lab.request.hint")}</p>
        <TextField
          id="request-search"
          label={t("lab.request.search")}
          hideLabel
          icon={Search}
          placeholder={t("lab.request.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          autoComplete="off"
        />
        {isOpen && <OpenVisits search={search} onPick={onPick} />}
      </div>
    </Modal>
  );
}

/** The open visits the person may order for, newest arrivals last. */
function OpenVisits({
  search,
  onPick,
}: {
  search: string;
  onPick: (visit: VisitSummary) => void;
}) {
  const { t } = useTranslation();
  const { can, hasModule } = useWorkspace();
  const canOpd = hasModule("opd") && can("opd.view") && can("opd.approve");
  const canEmergency =
    hasModule("emergency") && can("emergency.view") && can("emergency.edit");

  const { data, error } = useApiData(async () => {
    const [opd, emergency] = await Promise.all([
      canOpd ? visitsApi.getOpdBoard() : null,
      canEmergency ? visitsApi.getEmergencyBoard() : null,
    ]);
    return [...(emergency?.visits ?? []), ...(opd?.visits ?? [])];
  }, [canOpd, canEmergency]);

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!data) return <LoadingState label={t("lab.request.loading")} />;

  const shown = data.filter((visit) =>
    matchesSearch(visit.patient, search.trim()),
  );
  if (shown.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-fg-muted">
        {data.length === 0 ? t("lab.request.none") : t("lab.request.noMatch")}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line rounded-lg border border-line">
      {shown.map((visit) => (
        <li key={visit.id}>
          <button
            type="button"
            data-request-visit={visit.visitNumber}
            onClick={() => onPick(visit)}
            className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">
                {getFormalName(visit.patient)}
              </p>
              <p className="text-sm text-fg-muted">
                {visit.patient.mrn} · {visit.visitNumber}
              </p>
            </div>
            <Badge tone={visit.type === "emergency" ? "danger" : "info"}>
              {visit.type === "emergency"
                ? t("lab.request.emergency")
                : t("lab.request.outpatient")}
            </Badge>
            <ChevronRight className="size-4 text-fg-muted" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
