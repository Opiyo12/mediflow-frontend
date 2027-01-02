import { useState } from "react";
import type { FormEvent } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Modal,
  RadioButtons,
  Select,
  TextField,
} from "@/components/ui";
import {
  getFormalName,
  PatientPicker,
  usePatientText,
} from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import {
  InfectionScreening,
  OPD_CLINICS,
  visitsApi,
} from "@/features/facility/visits";
import type {
  InfectionSign,
  OpdClinic,
  VisitSummary,
} from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";

type Payer = Patient["payer"];
type CheckInField = "clinic" | "payerName" | "memberNumber";

const PAYER_CATEGORIES: Payer["category"][] = [
  "cash",
  "insurance",
  "corporate",
];

/**
 * Checks a registered patient in to an outpatient clinic (BR-OPD-01 to 04).
 * Only confirmed records can be picked: a temporary emergency record is
 * completed or merged first. A patient with an open visit is refused by the
 * server (BR-VIS-01).
 */
export function CheckInDialog({
  isOpen,
  onClose,
  onCheckedIn,
  initialPatient = null,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCheckedIn: (visit: VisitSummary) => void;
  /** Already chosen, e.g. "Check in to OPD" right after registering. */
  initialPatient?: Patient | null;
}) {
  const { t } = useTranslation();
  const { payerText, ageAndSex } = usePatientText();
  const [patient, setPatient] = useState<Patient | null>(initialPatient);
  const [clinic, setClinic] = useState<OpdClinic | "">("");
  const [visitKind, setVisitKind] = useState<"new" | "followUp">("new");
  const [reasonForVisit, setReasonForVisit] = useState("");
  const [infectionSigns, setInfectionSigns] = useState<InfectionSign[]>([]);
  const [isOtherPayer, setIsOtherPayer] = useState(false);
  const [payer, setPayer] = useState<Payer>({
    category: "cash",
    name: "",
    memberNumber: "",
  });
  const [errors, setErrors] = useState<Partial<Record<CheckInField, string>>>(
    {},
  );
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function reset() {
    setPatient(null);
    setClinic("");
    setVisitKind("new");
    setReasonForVisit("");
    setInfectionSigns([]);
    setIsOtherPayer(false);
    setPayer({ category: "cash", name: "", memberNumber: "" });
    setErrors({});
    setSaveError("");
  }

  function close() {
    if (isSaving) return;
    reset();
    onClose();
  }

  /** The same payer rules as registration (BR-REG-10). */
  function checkForm(): Partial<Record<CheckInField, string>> {
    const found: Partial<Record<CheckInField, string>> = {};
    if (clinic === "") found.clinic = t("opd.error.clinicRequired");
    if (isOtherPayer && payer.category !== "cash" && !payer.name.trim()) {
      found.payerName = t("patients.rule.required", {
        label: t(`patients.field.payerName.${payer.category}`),
      });
    }
    if (
      isOtherPayer &&
      payer.category === "insurance" &&
      !payer.memberNumber.trim()
    ) {
      found.memberNumber = t("patients.rule.required", {
        label: t("patients.field.memberNumber"),
      });
    }
    return found;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!patient || isSaving) return;
    const found = checkForm();
    setErrors(found);
    if (Object.keys(found).length > 0 || clinic === "") return;

    setIsSaving(true);
    setSaveError("");
    try {
      const visit = await visitsApi.checkIn(patient.id, {
        clinic,
        isFollowUp: visitKind === "followUp",
        reasonForVisit,
        visitPayer: isOtherPayer ? payer : null,
        infectionSigns,
      });
      reset();
      onCheckedIn(visit);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={t("opd.checkIn.title")}
      onClose={close}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-sm text-fg-muted">{t("opd.checkIn.description")}</p>
        {patient && (
          <p
            className="rounded-lg border border-primary/30 bg-primary-soft px-4 py-3 text-sm text-fg"
            data-checkin-patient={patient.mrn}
          >
            <span className="text-fg-muted">{t("opd.checkIn.patient")} </span>
            <span className="font-semibold">{getFormalName(patient)}</span>
            {" · "}
            <span className="font-mono">{patient.mrn}</span> · {ageAndSex(patient)}
          </p>
        )}
        <PatientPicker
          id="checkin-search"
          selectedId={patient?.id ?? ""}
          canPick={(item) => item.identityStatus === "confirmed"}
          onSelect={(picked) => {
            setPatient(picked);
            setSaveError("");
          }}
        />
        {patient && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                id="checkin-clinic"
                label={t("opd.field.clinic")}
                isRequired
                placeholder={t("patients.choose")}
                options={OPD_CLINICS.map((item) => ({
                  value: item,
                  label: t(`opd.clinic.${item}`),
                }))}
                value={clinic}
                onChange={(event) =>
                  setClinic(event.target.value as OpdClinic | "")
                }
                error={errors.clinic}
              />
              <RadioButtons
                id="checkin-kind"
                label={t("opd.field.visitKind")}
                options={[
                  { value: "new", label: t("opd.visitKind.new") },
                  { value: "followUp", label: t("opd.visitKind.followUp") },
                ]}
                value={visitKind}
                onChange={setVisitKind}
              />
            </div>
            <TextField
              id="checkin-reason"
              label={t("emergency.field.reasonForVisit")}
              placeholder={t("opd.field.reasonPlaceholder")}
              value={reasonForVisit}
              onChange={(event) => setReasonForVisit(event.target.value)}
              maxLength={200}
              autoComplete="off"
            />

            <InfectionScreening
              id="checkin-infection"
              signs={infectionSigns}
              onChange={setInfectionSigns}
            />

            <div className="space-y-3 rounded-lg border border-line p-4">
              <p className="text-sm text-fg">
                {t("opd.payer.usual", { payer: payerText(patient) })}
              </p>
              <Checkbox
                id="checkin-otherPayer"
                label={t("opd.payer.change")}
                checked={isOtherPayer}
                onChange={() => setIsOtherPayer((value) => !value)}
              />
              {isOtherPayer && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Select
                    id="checkin-payerCategory"
                    label={t("opd.payer.category")}
                    options={PAYER_CATEGORIES.map((item) => ({
                      value: item,
                      label: t(`patients.payer.${item}`),
                    }))}
                    value={payer.category}
                    onChange={(event) =>
                      setPayer({
                        category: event.target.value as Payer["category"],
                        name: "",
                        memberNumber: "",
                      })
                    }
                  />
                  {payer.category !== "cash" && (
                    <TextField
                      id="checkin-payerName"
                      label={t(`patients.field.payerName.${payer.category}`)}
                      isRequired
                      value={payer.name}
                      onChange={(event) =>
                        setPayer({ ...payer, name: event.target.value })
                      }
                      error={errors.payerName}
                      autoComplete="off"
                    />
                  )}
                  {payer.category === "insurance" && (
                    <TextField
                      id="checkin-memberNumber"
                      label={t("patients.field.memberNumber")}
                      isRequired
                      value={payer.memberNumber}
                      onChange={(event) =>
                        setPayer({ ...payer, memberNumber: event.target.value })
                      }
                      error={errors.memberNumber}
                      autoComplete="off"
                    />
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {saveError && <Alert variant="error">{saveError}</Alert>}

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving} disabled={!patient}>
            {t("opd.checkIn.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
