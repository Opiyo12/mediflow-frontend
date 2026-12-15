import {
  validateEmail,
  validatePhone,
  validateRequired,
} from "@/lib/validation";
import type { FormErrors } from "@/lib/validation";
import type { NewFacilityInput } from "../types";

/** Checks the "Add facility" form and returns an error message for each invalid field. */
export function validateFacilityForm(
  values: NewFacilityInput,
): FormErrors<NewFacilityInput> {
  return {
    name: validateRequired(values.name, "Facility name"),
    type: values.type === "" ? "Choose the type of facility." : undefined,
    location: validateRequired(values.location, "Location"),
    phone: validatePhone(values.phone),
    email: validateEmail(values.email),
    adminName: validateRequired(values.adminName, "Administrator name"),
    adminEmail: validateEmail(values.adminEmail),
  };
}
