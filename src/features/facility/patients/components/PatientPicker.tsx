import { useState } from "react";
import { Search } from "lucide-react";
import { Alert, Avatar, LoadingState, TextField } from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { patientsApi } from "../api/patientsApi";
import { usePatientText } from "../hooks/usePatientText";
import type { Patient } from "../types";
import { matchesSearch } from "../utils/filterPatients";
import { getFormalName } from "../utils/patientName";

/** How many matches are listed. Typing more narrows them down. */
const MAX_RESULTS = 6;

/**
 * Search the facility's patients and pick one (name, MRN, phone, ID, or a
 * scanned card). Nothing is listed until something is typed, so a long list
 * never invites picking the wrong person.
 */
export function PatientPicker({
  id,
  selectedId,
  onSelect,
  canPick = () => true,
}: {
  id: string;
  selectedId: string;
  onSelect: (patient: Patient) => void;
  /** Which patients may be picked, e.g. only confirmed records. */
  canPick?: (patient: Patient) => boolean;
}) {
  const { t } = useTranslation();
  const { ageAndSex } = usePatientText();
  const [search, setSearch] = useState("");
  const { data: patients, error } = useApiData(patientsApi.listPatients);

  const matches =
    search.trim().length < 2 || !patients
      ? []
      : patients
          .filter((patient) => canPick(patient))
          .filter((patient) => matchesSearch(patient, search))
          .slice(0, MAX_RESULTS);

  return (
    <div className="space-y-3">
      <TextField
        id={id}
        label={t("patients.search")}
        placeholder={t("patients.searchPlaceholder")}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        autoComplete="off"
        icon={Search}
      />
      {error && <Alert variant="error">{error}</Alert>}
      {!patients && !error && <LoadingState label={t("patients.loading")} />}
      {patients && search.trim().length >= 2 && matches.length === 0 && (
        <p className="text-sm text-fg-muted">{t("patients.picker.none")}</p>
      )}
      {matches.length > 0 && (
        <ul
          className="divide-y divide-line overflow-hidden rounded-lg border border-line"
          aria-label={t("patients.picker.results")}
        >
          {matches.map((patient) => {
            const isSelected = patient.id === selectedId;
            return (
              <li key={patient.id}>
                <button
                  type="button"
                  onClick={() => onSelect(patient)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-muted",
                    isSelected &&
                      "bg-primary-soft ring-2 ring-primary ring-inset",
                  )}
                >
                  <Avatar name={getFormalName(patient)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-fg">
                      {getFormalName(patient)}
                    </span>
                    <span className="block text-xs text-fg-muted">
                      <span className="font-mono">{patient.mrn}</span> ·{" "}
                      {ageAndSex(patient)}
                      {patient.phone && ` · ${patient.phone}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
