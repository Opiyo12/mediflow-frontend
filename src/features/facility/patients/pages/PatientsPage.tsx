import { useState } from "react";
import { useNavigate } from "react-router";
import { CalendarPlus, Search, UserPlus, Users, X } from "lucide-react";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  LoadingState,
  PageHeader,
  Pagination,
  Select,
  StatCard,
  TextField,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getPageItems } from "@/lib/pagination";
import { patientsApi } from "../api/patientsApi";
import { PatientsTable } from "../components/PatientsTable";
import { PATIENTS_PAGE_SIZE, PAYER_CATEGORIES, SEXES } from "../constants";
import { getTodayText, toDateText } from "../utils/age";
import {
  DEFAULT_PATIENT_FILTERS,
  filterPatients,
  hasActiveFilters,
} from "../utils/filterPatients";
import type { PatientFilters } from "../utils/filterPatients";
import { getPatientRecordUrl, readScannedText } from "../utils/patientLinks";

/**
 * The patient register. Search first, register second:
 * the receptionist always looks the patient up before creating a new file,
 * so nobody ends up with two. "Register new patient" takes the search text along.
 */
export function PatientsPage() {
  const { t } = useTranslation();
  const { can } = useWorkspace();
  const navigate = useNavigate();
  const {
    data: patients,
    isLoading,
    error,
  } = useApiData(patientsApi.listPatients);
  const [filters, setFilters] = useState(DEFAULT_PATIENT_FILTERS);
  const [page, setPage] = useState(1);

  function changeFilters(changes: Partial<PatientFilters>) {
    setFilters({ ...filters, ...changes });
    setPage(1); // a new search starts on the first page
  }

  const canRegister = can("registration.create");
  const search = readScannedText(filters.search).trim();
  const newPatientUrl = search
    ? `${ROUTES.newPatient}?q=${encodeURIComponent(search)}`
    : ROUTES.newPatient;

  if (isLoading && !patients) {
    return <LoadingState label={t("patients.loading")} />;
  }
  if (error || !patients) {
    return <Alert variant="error">{error}</Alert>;
  }

  const today = getTodayText();
  const registeredOn = (prefix: string) =>
    patients.filter((patient) =>
      toDateText(new Date(patient.registeredAt)).startsWith(prefix),
    ).length;
  const found = filterPatients(patients, filters);
  const isFiltered = hasActiveFilters(filters);

  return (
    <>
      <title>{`${t("patients.title")} | MediFlow`}</title>
      <PageHeader
        title={t("patients.title")}
        description={t("patients.description")}
        actions={
          canRegister && (
            <ButtonLink to={ROUTES.newPatient}>
              <UserPlus className="size-4" aria-hidden="true" />
              {t("patients.register")}
            </ButtonLink>
          )
        }
      />

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label={t("patients.stats.total")}
            value={patients.length}
            icon={Users}
            tone="primary"
          />
          <StatCard
            label={t("patients.stats.today")}
            value={registeredOn(today)}
            icon={UserPlus}
            tone="success"
          />
          <StatCard
            label={t("patients.stats.month")}
            value={registeredOn(today.slice(0, 7))}
            icon={CalendarPlus}
            tone="neutral"
          />
        </div>

        <Card padded={false}>
          <div className="space-y-3 border-b border-line p-4">
            <TextField
              id="patient-search"
              label={t("patients.search")}
              hideLabel
              type="search"
              placeholder={t("patients.searchPlaceholder")}
              icon={Search}
              value={filters.search}
              onChange={(event) =>
                changeFilters({ search: event.target.value })
              }
              // Enter (also sent by a card scanner) opens the file when
              // exactly one patient matches.
              onKeyDown={(event) => {
                if (event.key === "Enter" && found.length === 1) {
                  navigate(getPatientRecordUrl(found[0].id));
                }
              }}
              autoFocus
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
              <Select
                id="filter-sex"
                label={t("patients.field.sex")}
                hideLabel
                value={filters.sex}
                onChange={(event) =>
                  changeFilters({
                    sex: event.target.value as PatientFilters["sex"],
                  })
                }
                options={[
                  { value: "all", label: t("patients.filter.anySex") },
                  ...SEXES.map((sex) => ({
                    value: sex,
                    label: t(`patients.sex.${sex}`),
                  })),
                ]}
              />
              <Select
                id="filter-payer"
                label={t("patients.col.payer")}
                hideLabel
                value={filters.payer}
                onChange={(event) =>
                  changeFilters({
                    payer: event.target.value as PatientFilters["payer"],
                  })
                }
                options={[
                  { value: "all", label: t("patients.filter.anyPayer") },
                  ...PAYER_CATEGORIES.map((type) => ({
                    value: type,
                    label: t(`patients.payer.${type}`),
                  })),
                ]}
              />
              <Select
                id="filter-registered"
                label={t("patients.col.registered")}
                hideLabel
                value={filters.registered}
                onChange={(event) =>
                  changeFilters({
                    registered: event.target
                      .value as PatientFilters["registered"],
                  })
                }
                options={(["any", "today", "week", "month"] as const).map(
                  (value) => ({
                    value,
                    label: t(`patients.filter.registered.${value}`),
                  }),
                )}
              />
              <Select
                id="filter-sort"
                label={t("patients.filter.sortLabel")}
                hideLabel
                value={filters.sort}
                onChange={(event) =>
                  changeFilters({
                    sort: event.target.value as PatientFilters["sort"],
                  })
                }
                options={(["newest", "oldest", "name"] as const).map(
                  (value) => ({
                    value,
                    label: t(`patients.filter.sort.${value}`),
                  }),
                )}
              />
              {isFiltered && (
                <Button
                  variant="ghost"
                  onClick={() => changeFilters(DEFAULT_PATIENT_FILTERS)}
                >
                  <X className="size-4" aria-hidden="true" />
                  {t("patients.filter.clear")}
                </Button>
              )}
            </div>
          </div>

          {found.length > 0 ? (
            <>
              <PatientsTable
                patients={getPageItems(found, page, PATIENTS_PAGE_SIZE)}
              />
              <Pagination
                page={page}
                pageSize={PATIENTS_PAGE_SIZE}
                total={found.length}
                onChange={setPage}
              />
            </>
          ) : (
            <EmptyState
              icon={Search}
              title={
                patients.length === 0
                  ? t("patients.emptyTitle")
                  : t("patients.noMatchTitle")
              }
              description={
                patients.length === 0
                  ? t("patients.emptyDescription")
                  : search
                    ? t("patients.noMatchFor", { search })
                    : t("patients.noMatchDescription")
              }
              action={
                canRegister && (
                  <ButtonLink to={newPatientUrl}>
                    <UserPlus className="size-4" aria-hidden="true" />
                    {t("patients.registerNew")}
                  </ButtonLink>
                )
              }
            />
          )}
        </Card>
      </div>
    </>
  );
}
