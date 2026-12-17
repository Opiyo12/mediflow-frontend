import { Select, TextField } from "@/components/ui";
import type { FormErrors } from "@/lib/validation";
import { FACILITY_TYPE_OPTIONS } from "../../constants";
import type { DetailsValues } from "../../types";

interface DetailsStepProps {
  values: DetailsValues;
  errors: FormErrors<DetailsValues>;
  onChange: (values: DetailsValues) => void;
}

/** Step 1: who the facility is and how to reach it. */
export function DetailsStep({ values, errors, onChange }: DetailsStepProps) {
  function setField(field: keyof DetailsValues, value: string) {
    onChange({ ...values, [field]: value });
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="name"
          label="Facility name"
          placeholder="e.g. Riverside General Hospital"
          value={values.name}
          onChange={(event) => setField("name", event.target.value)}
          error={errors.name}
          className="sm:col-span-2"
        />
        <TextField
          id="registrationNumber"
          label="Registration number"
          placeholder="e.g. MOH-HSP-2026-0412"
          hint="The licence number from the health ministry."
          value={values.registrationNumber}
          onChange={(event) =>
            setField("registrationNumber", event.target.value)
          }
          error={errors.registrationNumber}
        />
        <Select
          id="type"
          label="Type"
          placeholder="Choose a type"
          options={FACILITY_TYPE_OPTIONS}
          value={values.type}
          onChange={(event) => setField("type", event.target.value)}
          error={errors.type}
        />
      </section>

      <section>
        <h3 className="mb-4 text-sm font-semibold text-fg">Contact</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="phone"
            label="Phone"
            type="tel"
            placeholder="0700 100 200"
            value={values.phone}
            onChange={(event) => setField("phone", event.target.value)}
            error={errors.phone}
          />
          <TextField
            id="email"
            label="Email"
            type="email"
            placeholder="info@facility.com"
            value={values.email}
            onChange={(event) => setField("email", event.target.value)}
            error={errors.email}
          />
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-sm font-semibold text-fg">Physical address</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="street"
            label="Street and building"
            placeholder="12 River Road"
            value={values.street}
            onChange={(event) => setField("street", event.target.value)}
            className="sm:col-span-2"
          />
          <TextField
            id="city"
            label="City or town"
            value={values.city}
            onChange={(event) => setField("city", event.target.value)}
            error={errors.city}
          />
          <TextField
            id="region"
            label="Region / district"
            value={values.region}
            onChange={(event) => setField("region", event.target.value)}
          />
          <TextField
            id="country"
            label="Country"
            value={values.country}
            onChange={(event) => setField("country", event.target.value)}
            error={errors.country}
          />
        </div>
      </section>
    </div>
  );
}
