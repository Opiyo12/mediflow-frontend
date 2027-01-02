import { Card, DetailList, PageHeader } from "@/components/ui";
import { PatientCard } from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { BillingSettings } from "../components/BillingSettings";
import { LabSettings } from "../components/LabSettings";
import { LogoUploader } from "../components/LogoUploader";

/** A made-up patient, only to show how the card looks with the logo. */
const SAMPLE_PATIENT: Patient = {
  id: "sample",
  facilityId: "",
  mrn: "ABC-00001",
  identityStatus: "confirmed",
  temporaryAlias: "",
  mergedInto: null,
  title: "",
  firstName: "Jane",
  middleName: "",
  lastName: "Doe",
  sex: "female",
  dateOfBirth: "1990-01-15",
  isDateOfBirthEstimated: false,
  maritalStatus: "",
  occupation: "",
  nationality: "",
  identifier: { type: "", number: "" },
  phone: "",
  alternativePhone: "",
  email: "",
  address: { village: "", town: "", district: "", country: "" },
  nextOfKin: { name: "", relationship: "", phone: "" },
  payer: { category: "cash", name: "", memberNumber: "" },
  allergyStatus: "unknown",
  allergies: "",
  registeredAt: "",
  registeredBy: "",
  updatedAt: "",
  updatedBy: "",
};

/**
 * Settings → Facility profile (Facility Admin).
 * The logo printed on patient cards, and the details MediFlow has on file.
 */
export function FacilitySettingsPage() {
  const { t } = useTranslation();
  const { workspace, can, hasModule } = useWorkspace();
  const { facility } = workspace;
  const { address } = facility;

  return (
    <>
      <title>{`${t("settings.title")} | MediFlow`}</title>
      <PageHeader
        title={t("settings.title")}
        description={t("settings.description")}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card
          title={t("settings.logo.title")}
          description={t("settings.logo.description")}
        >
          <LogoUploader canEdit={can("settings.edit")} />
        </Card>

        <Card
          title={t("settings.preview.title")}
          description={t("settings.preview.description")}
        >
          <PatientCard patient={SAMPLE_PATIENT} />
        </Card>

        {hasModule("billing") && (
          <Card
            title={t("settings.billing.title")}
            description={t("settings.billing.description")}
            className="lg:col-span-2"
          >
            <BillingSettings canEdit={can("settings.edit")} />
          </Card>
        )}

        {hasModule("laboratory") && (
          <Card
            title={t("settings.lab.title")}
            description={t("settings.lab.description")}
            className="lg:col-span-2"
          >
            <LabSettings canEdit={can("settings.edit")} />
          </Card>
        )}

        <Card
          title={t("settings.details.title")}
          description={t("settings.details.description")}
          className="lg:col-span-2"
        >
          <DetailList
            items={[
              { label: t("settings.details.name"), value: facility.name },
              { label: t("settings.details.phone"), value: facility.phone },
              { label: t("settings.details.email"), value: facility.email },
              {
                label: t("settings.details.address"),
                value: [address.city, address.region, address.country]
                  .filter(Boolean)
                  .join(", "),
              },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
