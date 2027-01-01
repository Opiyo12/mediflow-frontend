import type { Permission, PermissionAction, PermissionArea } from "./types";

/*
  The roles MediFlow comes with, and what each can do at the start.
  The super admin can change their permissions on the Roles & Permissions page.
  Their ids match the facility roles in features/auth (e.g. "doctor").
*/

/** e.g. allow("billing", "view", "create") → ["billing.view", "billing.create"] */
function allow(
  area: PermissionArea,
  ...actions: PermissionAction[]
): Permission[] {
  return actions.map((action): Permission => `${area}.${action}`);
}

/** A role as stored (the staff count is worked out when the roles are loaded). */
export interface DefaultRole {
  id: string;
  name: string;
  description: string;
  hasFullAccess: boolean;
  permissions: Permission[];
}

export const DEFAULT_ROLES: DefaultRole[] = [
  {
    id: "facility_admin",
    name: "Facility Admin",
    description: "Runs the facility: staff, settings and every module",
    hasFullAccess: true,
    permissions: [],
  },
  {
    id: "receptionist",
    name: "Receptionist",
    description: "Registers patients, books visits and manages queues",
    hasFullAccess: false,
    permissions: [
      ...allow("registration", "view", "create", "edit"),
      ...allow("opd", "view", "create"),
      ...allow("appointments", "view", "create", "edit", "delete"),
      ...allow("queue", "view", "create", "edit"),
      ...allow("patient_engagement", "view", "create"),
      ...allow("telemedicine", "view", "create", "edit"),
      ...allow("emergency", "view", "create"),
      ...allow("billing", "view"),
    ],
  },
  {
    id: "nurse",
    name: "Nurse",
    description: "Takes vitals, gives care and medicines on the wards",
    hasFullAccess: false,
    permissions: [
      ...allow("registration", "view"),
      ...allow("queue", "view", "edit"),
      ...allow("emergency", "view", "create", "edit"),
      ...allow("opd", "view", "create", "edit"),
      ...allow("ipd", "view", "create", "edit"),
      ...allow("bed_management", "view", "edit"),
      ...allow("nursing", "view", "create", "edit"),
      ...allow("icu", "view", "create", "edit"),
      ...allow("maternity", "view", "create", "edit"),
      ...allow("discharge", "view"),
      ...allow("laboratory", "view"),
      ...allow("radiology", "view"),
      ...allow("blood_bank", "view"),
      ...allow("pharmacy", "view"),
      ...allow("dietary_housekeeping", "view", "create"),
    ],
  },
  {
    id: "doctor",
    name: "Doctor",
    description: "Sees patients, orders tests, prescribes and admits",
    hasFullAccess: false,
    permissions: [
      ...allow("registration", "view"),
      ...allow("appointments", "view"),
      ...allow("queue", "view", "edit"),
      ...allow("telemedicine", "view", "create", "edit"),
      ...allow("emergency", "view", "create", "edit"),
      ...allow("opd", "view", "create", "edit", "approve"),
      ...allow("ipd", "view", "create", "edit"),
      ...allow("nursing", "view"),
      ...allow("icu", "view", "create", "edit"),
      ...allow("ot", "view", "create", "edit"),
      ...allow("maternity", "view", "create", "edit"),
      ...allow("discharge", "view", "create", "edit", "approve"),
      ...allow("mortuary", "view", "create"),
      ...allow("laboratory", "view", "create"),
      ...allow("radiology", "view", "create"),
      ...allow("blood_bank", "view", "create"),
      ...allow("pharmacy", "view"),
      ...allow("dashboards", "view"),
    ],
  },
  {
    id: "lab_technician",
    name: "Lab Technician",
    description: "Collects samples, runs tests and releases results",
    hasFullAccess: false,
    permissions: [
      ...allow("registration", "view"),
      ...allow("laboratory", "view", "create", "edit", "approve"),
      ...allow("blood_bank", "view", "create", "edit", "approve"),
      ...allow("inventory", "view", "create"),
    ],
  },
  {
    id: "pharmacist",
    name: "Pharmacist",
    description: "Dispenses medicines and looks after drug stock",
    hasFullAccess: false,
    permissions: [
      ...allow("registration", "view"),
      ...allow("opd", "view"),
      ...allow("pharmacy", "view", "create", "edit", "delete", "approve"),
      ...allow("inventory", "view", "create", "edit"),
    ],
  },
  {
    id: "cashier",
    name: "Cashier",
    description: "Takes payments, issues receipts and handles insurance",
    hasFullAccess: false,
    permissions: [
      ...allow("registration", "view"),
      // Takes payments; prices (billing.edit) are set by management.
      ...allow("billing", "view", "create"),
      ...allow("insurance", "view", "create", "edit"),
      ...allow("dashboards", "view"),
    ],
  },
];
