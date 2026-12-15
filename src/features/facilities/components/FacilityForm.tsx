import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Building2, Mail, MapPin, Phone, UserRound } from "lucide-react";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Select,
  TextField,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { getErrorMessage } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import { facilitiesApi } from "../api/facilitiesApi";
import { FACILITY_TYPE_OPTIONS } from "../constants";
import type { CreatedFacility, NewFacilityInput } from "../types";
import { validateFacilityForm } from "../utils/validateFacilityForm";

const INITIAL_VALUES: NewFacilityInput = {
  name: "",
  type: "",
  location: "",
  phone: "",
  email: "",
  adminName: "",
  adminEmail: "",
};

interface FacilityFormProps {
  /** Called with the new facility once it has been created. */
  onCreated: (result: CreatedFacility) => void;
}

/** The "Add facility" form: facility details + its first administrator. */
export function FacilityForm({ onCreated }: FacilityFormProps) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors<NewFacilityInput>>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: undefined }); // clear the field's error while typing
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    const validationErrors = validateFacilityForm(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await facilitiesApi.createFacility(values);
      onCreated(result);
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={isSubmitting} className="space-y-6">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <Card
          title="Facility details"
          description="How the facility appears across MediFlow."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              id="name"
              name="name"
              label="Facility name"
              placeholder="e.g. Riverside General Hospital"
              icon={Building2}
              autoFocus
              value={values.name}
              onChange={handleChange}
              error={errors.name}
            />
            <Select
              id="type"
              name="type"
              label="Type of facility"
              placeholder="Choose a type"
              options={FACILITY_TYPE_OPTIONS}
              value={values.type}
              onChange={handleChange}
              error={errors.type}
            />
            <TextField
              id="location"
              name="location"
              label="Location"
              placeholder="Town, district or address"
              icon={MapPin}
              value={values.location}
              onChange={handleChange}
              error={errors.location}
            />
            <TextField
              id="phone"
              name="phone"
              type="tel"
              label="Phone number"
              placeholder="e.g. 0700 100 200"
              icon={Phone}
              value={values.phone}
              onChange={handleChange}
              error={errors.phone}
            />
            <TextField
              id="email"
              name="email"
              type="email"
              label="Facility email"
              placeholder="info@facility.com"
              icon={Mail}
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              className="md:col-span-2"
            />
          </div>
        </Card>

        <Card
          title="Facility administrator"
          description="This person manages the facility's staff accounts and settings. They will receive sign-in details."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              id="adminName"
              name="adminName"
              label="Full name"
              placeholder="e.g. Grace Miller"
              icon={UserRound}
              value={values.adminName}
              onChange={handleChange}
              error={errors.adminName}
            />
            <TextField
              id="adminEmail"
              name="adminEmail"
              type="email"
              label="Email address"
              placeholder="admin@facility.com"
              hint="They will use this email to sign in."
              icon={Mail}
              value={values.adminEmail}
              onChange={handleChange}
              error={errors.adminEmail}
            />
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <ButtonLink to={ROUTES.facilities} variant="secondary">
            Cancel
          </ButtonLink>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? "Creating facility…" : "Create facility"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
