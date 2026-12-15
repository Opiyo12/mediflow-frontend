import type { UserRole } from "./types";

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
