export type FacilityType =
  "hospital" | "medical_center" | "clinic" | "pharmacy" | "laboratory";

export type FacilityStatus = "active" | "suspended";

/** A hospital, clinic or other health facility using MediFlow. */
export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  location: string;
  phone: string;
  email: string;
  status: FacilityStatus;
  /** ISO date, e.g. "2026-09-02T08:00:00.000Z" */
  createdAt: string;
  adminName: string;
  adminEmail: string;
  /** Number of user accounts in this facility, including its admin. */
  staffCount: number;
}

/** The values of the "Add facility" form. */
export interface NewFacilityInput {
  name: string;
  /** Empty until the user picks a type. */
  type: FacilityType | "";
  location: string;
  phone: string;
  email: string;
  adminName: string;
  adminEmail: string;
}

/** What the server returns after creating a facility. */
export interface CreatedFacility {
  facility: Facility;
  /**
   * The admin's first password. Only the mock API returns it;
   * a real server emails an invitation to the admin instead.
   */
  temporaryPassword?: string;
}
