import type { FacilityRole, UserRole } from "./types";

/** Human-friendly names for each role, for display in the UI. */
export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin",
  facility_admin: "Facility Admin",
  receptionist: "Receptionist",
  nurse: "Nurse",
  doctor: "Doctor",
  lab_technician: "Lab Technician",
  pharmacist: "Pharmacist",
  cashier: "Cashier",
};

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
