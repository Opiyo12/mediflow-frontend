import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  ClipboardList,
  FlaskConical,
  GitMerge,
  History,
  IdCard,
  Pencil,
  Siren,
  UserRound,
} from "lucide-react";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  DetailList,
  LoadingState,
  Modal,
  PageHeader,
  Tabs,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
// Deep import: the laboratory index exports pages that import this feature's index.
import { PatientLabResults } from "@/features/facility/laboratory/components/PatientLabResults";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { patientsApi } from "../api/patientsApi";
import { PatientBanner } from "../components/PatientBanner";
import { PatientCard } from "../components/PatientCard";
import { PatientCardActions } from "../components/PatientCardActions";
import { CheckInButton } from "../components/CheckInButton";
import { PatientHistory } from "../components/PatientHistory";
import { MergePatientDialog } from "../components/MergePatientDialog";
import { PatientVisits } from "../components/PatientVisits";
import { usePatientText } from "../hooks/usePatientText";
import type { Patient } from "../types";
import { getFullName } from "../utils/patientName";
import { getEditPatientUrl, getPatientRecordUrl } from "../utils/patientLinks";

type PatientTab = "demographics" | "visits" | "results" | "history";

/** The patient's file: the banner on top, then their details and visits. */
export function PatientRecordPage() {
  const { patientId = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const { can, hasModule } = useWorkspace();
  const canSeeResults = hasModule("laboratory") && can("laboratory.view");
  const [tab, setTab] = useState<PatientTab>("demographics");
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [isMergeOpen, setIsMergeOpen] = useState(false);
  const {
    data: patient,
    isLoading,
    error,
  } = useApiData(() => patientsApi.getPatient(patientId), [patientId]);
  const backLink = { to: ROUTES.patients, label: t("patients.title") };

  if (isLoading && !patient) {
    return <LoadingState label={t("patients.loadingOne")} />;
  }
  if (error || !patient) {
    return (
      <>
        <PageHeader title={t("patients.title")} backLink={backLink} />
        <Alert variant="error">{error}</Alert>
      </>
    );
  }

  const state = location.state as { saved?: boolean; merged?: string } | null;
  const justSaved = state?.saved;

  // BR-EMG-10: a merged record is history; the patient's record is the target.
  if (patient.identityStatus === "merged" && patient.mergedInto) {
    const into = patient.mergedInto;
    return (
      <>
        <title>{`${patient.mrn} | MediFlow`}</title>
        <PageHeader title={t("patients.record")} backLink={backLink} />
        <Alert variant="warning">
          <p>
            {t("patients.merged.notice", {
              alias: patient.temporaryAlias,
              mrn: into.intoMrn,
              date: formatDateTimeIn(into.mergedAt, language),
              name: into.mergedBy,
            })}
          </p>
          <ButtonLink
            to={getPatientRecordUrl(into.intoPatientId)}
            variant="secondary"
            size="sm"
            className="mt-3"
          >
            {t("patients.merged.open", { mrn: into.intoMrn })}
          </ButtonLink>
        </Alert>
      </>
    );
  }
  const isTemporary = patient.identityStatus === "temporary";

  return (
    <>
      <title>{`${patient.mrn} | MediFlow`}</title>
      <PageHeader title={t("patients.record")} backLink={backLink} />

      <div className="space-y-6">
        {justSaved && <Alert variant="success">{t("patients.saved")}</Alert>}
        {state?.merged && (
          <Alert variant="success">
            {t("patients.merged.done", { alias: state.merged })}
          </Alert>
        )}

        <PatientBanner
          patient={patient}
          actions={
            <>
              <CheckInButton patient={patient} />
              <Button variant="secondary" onClick={() => setIsCardOpen(true)}>
                <IdCard className="size-4" aria-hidden="true" />
                {t("patients.card.button")}
              </Button>
              {can("registration.edit") && !isTemporary && (
                <ButtonLink
                  to={getEditPatientUrl(patient.id)}
                  variant="secondary"
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  {t("patients.edit")}
                </ButtonLink>
              )}
            </>
          }
        />

        {/* BR-EMG-10, 11: identify a temporary emergency record once stable. */}
        {isTemporary && (
          <section className="rounded-xl border border-warning/30 bg-warning-soft p-5">
            <h2 className="flex items-center gap-2 font-semibold text-fg">
              <Siren className="size-4 text-warning" aria-hidden="true" />
              {t("patients.identify.title")}
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              {t("patients.identify.description")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {can("registration.approve") && (
                <Button onClick={() => setIsMergeOpen(true)}>
                  <GitMerge className="size-4" aria-hidden="true" />
                  {t("patients.identify.merge")}
                </Button>
              )}
              {can("registration.edit") && (
                <ButtonLink
                  to={getEditPatientUrl(patient.id)}
                  variant="secondary"
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  {t("patients.identify.complete")}
                </ButtonLink>
              )}
            </div>
            {!can("registration.approve") && (
              <p className="mt-3 text-xs text-fg-muted">
                {t("patients.identify.askToMerge")}
              </p>
            )}
          </section>
        )}

        <Tabs
          label={t("patients.record")}
          value={tab}
          onChange={setTab}
          tabs={[
            {
              value: "demographics",
              label: t("patients.tab.demographics"),
              icon: UserRound,
            },
            {
              value: "visits",
              label: t("patients.tab.visits"),
              icon: ClipboardList,
            },
            ...(canSeeResults
              ? [
                  {
                    value: "results" as const,
                    label: t("patients.tab.results"),
                    icon: FlaskConical,
                  },
                ]
              : []),
            {
              value: "history",
              label: t("patients.tab.history"),
              icon: History,
            },
          ]}
        />

        {tab === "demographics" && <Demographics patient={patient} />}
        {tab === "history" && <PatientHistory patient={patient} />}
        {tab === "visits" && <PatientVisits patientId={patient.id} />}
        {tab === "results" && canSeeResults && (
          <PatientLabResults patientId={patient.id} />
        )}
      </div>

      <Modal
        isOpen={isCardOpen}
        title={t("patients.card.title")}
        onClose={() => setIsCardOpen(false)}
      >
        <div className="space-y-4 py-4">
          <PatientCard patient={patient} />
          <p className="text-center text-xs text-fg-muted">
            {t("patients.card.digitalHint")}
          </p>
        </div>
        <PatientCardActions patient={patient} />
      </Modal>

      {isTemporary && (
        <MergePatientDialog
          source={patient}
          isOpen={isMergeOpen}
          onClose={() => setIsMergeOpen(false)}
          onMerged={(target) =>
            navigate(getPatientRecordUrl(target.id), {
              state: { merged: patient.temporaryAlias },
            })
          }
        />
      )}
    </>
  );
}

/** Everything recorded at registration, in the same groups as the form. */
function Demographics({ patient }: { patient: Patient }) {
  const { t, language } = useTranslation();
  const { birthText, payerText } = usePatientText();
  const dash = "—";
  const { address, nextOfKin, payer, identifier } = patient;
  const place = [
    address.village,
    address.town,
    address.district,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title={t("patients.section.identity")}>
        <DetailList
          items={[
            {
              label: t("patients.field.fullName"),
              value: getFullName(patient),
            },
            {
              label: t("patients.field.title"),
              value: patient.title
                ? t(`patients.title.${patient.title}`)
                : dash,
            },
            {
              label: t("patients.field.dateOfBirth"),
              value: birthText(patient),
            },
            {
              label: t("patients.field.maritalStatus"),
              value: patient.maritalStatus
                ? t(`patients.marital.${patient.maritalStatus}`)
                : dash,
            },
          ]}
        />
      </Card>

      <Card title={t("patients.section.identification")}>
        <DetailList
          items={[
            {
              label: identifier.type
                ? t(`patients.idType.${identifier.type}`)
                : t("patients.field.idType"),
              value: identifier.number || t("patients.idType.none"),
            },
            {
              label: t("patients.field.nationality"),
              value: patient.nationality || dash,
            },
            {
              label: t("patients.field.occupation"),
              value: patient.occupation || dash,
            },
          ]}
        />
      </Card>

      <Card title={t("patients.section.contact")}>
        <DetailList
          items={[
            { label: t("patients.field.phone"), value: patient.phone || dash },
            {
              label: t("patients.field.alternativePhone"),
              value: patient.alternativePhone || dash,
            },
            { label: t("patients.field.email"), value: patient.email || dash },
            { label: t("patients.field.address"), value: place || dash },
          ]}
        />
      </Card>

      <Card title={t("patients.section.nextOfKin")}>
        {nextOfKin.name ? (
          <DetailList
            items={[
              { label: t("patients.field.kinName"), value: nextOfKin.name },
              {
                label: t("patients.field.kinRelationship"),
                value: nextOfKin.relationship
                  ? t(`patients.relationship.${nextOfKin.relationship}`)
                  : dash,
              },
              {
                label: t("patients.field.kinPhone"),
                value: nextOfKin.phone || dash,
              },
            ]}
          />
        ) : (
          <p className="text-sm text-fg-muted">{t("patients.noKin")}</p>
        )}
      </Card>

      <Card title={t("patients.section.payer")}>
        <DetailList
          items={[
            {
              label: t("patients.col.payer"),
              value: t(`patients.payer.${payer.category}`),
            },
            ...(payer.category !== "cash"
              ? [
                  {
                    label: t(`patients.field.payerName.${payer.category}`),
                    value: payerText(patient),
                  },
                  {
                    label:
                      payer.category === "insurance"
                        ? t("patients.field.memberNumber")
                        : t("patients.field.employeeNumber"),
                    value: payer.memberNumber || dash,
                  },
                ]
              : []),
          ]}
        />
      </Card>

      <Card title={t("patients.section.registration")}>
        <DetailList
          items={[
            {
              label: t("patients.field.mrn"),
              value: patient.mrn,
            },
            {
              label: t("patients.field.registeredAt"),
              value: formatDateTimeIn(patient.registeredAt, language),
            },
            {
              label: t("patients.field.registeredBy"),
              value: patient.registeredBy,
            },
            {
              label: t("patients.field.updatedAt"),
              value: formatDateTimeIn(patient.updatedAt, language),
            },
            {
              label: t("patients.field.updatedBy"),
              value: patient.updatedBy || patient.registeredBy,
            },
          ]}
        />
      </Card>
    </div>
  );
}
