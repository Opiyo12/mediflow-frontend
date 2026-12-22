import { Select, TextField } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { FormErrors } from "@/lib/validation";
import { FACILITY_TYPES } from "../../constants";
import type { DetailsValues } from "../../types";

interface DetailsStepProps {
  values: DetailsValues;
  errors: FormErrors<DetailsValues>;
  onChange: (values: DetailsValues) => void;
}

/** Step 1: who the facility is and how to reach it. */
export function DetailsStep({ values, errors, onChange }: DetailsStepProps) {
  const { t } = useTranslation();
  const typeOptions = FACILITY_TYPES.map((key) => ({
    value: key,
    label: t(`facilityType.${key}`),
  }));

  function setField(field: keyof DetailsValues, value: string) {
    onChange({ ...values, [field]: value });
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="name"
          label={t("facilities.field.facilityName")}
          placeholder={t("facilities.wizard.namePlaceholder")}
          value={values.name}
          onChange={(event) => setField("name", event.target.value)}
          error={errors.name}
          className="sm:col-span-2"
        />
        <TextField
          id="registrationNumber"
          label={t("facilities.field.registrationNumber")}
          placeholder="MOH-HSP-2026-0412"
          hint={t("facilities.wizard.registrationHint")}
          value={values.registrationNumber}
          onChange={(event) =>
            setField("registrationNumber", event.target.value)
          }
          error={errors.registrationNumber}
        />
        <Select
          id="type"
          label={t("facilities.field.type")}
          placeholder={t("facilities.wizard.typePlaceholder")}
          options={typeOptions}
          value={values.type}
          onChange={(event) => setField("type", event.target.value)}
          error={errors.type}
        />
      </section>

      <section>
        <h3 className="mb-4 text-sm font-semibold text-fg">
          {t("facilities.wizard.contact")}
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="phone"
            label={t("facilities.field.phone")}
            type="tel"
            placeholder="0700 100 200"
            value={values.phone}
            onChange={(event) => setField("phone", event.target.value)}
            error={errors.phone}
          />
          <TextField
            id="email"
            label={t("facilities.field.email")}
            type="email"
            placeholder="info@facility.com"
            value={values.email}
            onChange={(event) => setField("email", event.target.value)}
            error={errors.email}
          />
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-sm font-semibold text-fg">
          {t("facilities.wizard.physicalAddress")}
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="street"
            label={t("facilities.wizard.street")}
            placeholder="12 River Road"
            value={values.street}
            onChange={(event) => setField("street", event.target.value)}
            className="sm:col-span-2"
          />
          <TextField
            id="city"
            label={t("facilities.field.city")}
            value={values.city}
            onChange={(event) => setField("city", event.target.value)}
            error={errors.city}
          />
          <TextField
            id="region"
            label={t("facilities.wizard.region")}
            value={values.region}
            onChange={(event) => setField("region", event.target.value)}
          />
          <TextField
            id="country"
            label={t("facilities.field.country")}
            value={values.country}
            onChange={(event) => setField("country", event.target.value)}
            error={errors.country}
          />
        </div>
      </section>
    </div>
  );
}
