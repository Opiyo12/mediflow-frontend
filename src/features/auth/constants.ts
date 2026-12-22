import type { FacilityRole } from "./types";

/* Role names are shown in the chosen language: t(`role.${role}`). */

/** Every role a person can have inside a facility (everyone except the super admin). */
export const FACILITY_ROLES: FacilityRole[] = [
  "facility_admin",
  "receptionist",
  "nurse",
  "doctor",
  "lab_technician",
  "pharmacist",
  "cashier",
];
