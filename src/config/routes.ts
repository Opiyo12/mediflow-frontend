/**
 * Every URL in the app lives here.
 * Use `ROUTES.login` instead of typing "/login" by hand, so a URL
 * only ever needs to change in one place.
 *
 * For URLs with a parameter, build the link with React Router's generatePath:
 *   generatePath(ROUTES.facilityDetails, { facilityId: "fac-1" })  ->  "/platform/facilities/fac-1"
 */
export const ROUTES = {
  /** Sends each signed-in user to their own home page (see HomeRedirect). */
  home: "/",
  login: "/login",
  forgotPassword: "/forgot-password",

  // Super admin: the MediFlow platform
  platformDashboard: "/platform",
  facilities: "/platform/facilities",
  newFacility: "/platform/facilities/new",
  facilityDetails: "/platform/facilities/:facilityId",
  globalUsers: "/platform/users",
  userDetails: "/platform/users/:accountId",
  moduleManagement: "/platform/modules",
  rolesPermissions: "/platform/roles",
  subscriptions: "/platform/subscriptions",
  reports: "/platform/reports",
  auditLogs: "/platform/audit-logs",
  support: "/platform/support",
  supportTicket: "/platform/support/:ticketId",

  // Facility staff: inside one facility
  facilityDashboard: "/dashboard",
  facilityStaff: "/staff",
  patients: "/patients",
  newPatient: "/patients/new",
  patientRecord: "/patients/:patientId",
  editPatient: "/patients/:patientId/edit",
  /** Opened by scanning the QR code on a patient card. */
  patientByMrn: "/patients/mrn/:mrn",
  /** Emergency department board. */
  emergency: "/emergency",
  /** Triage (and re-triage) of one emergency visit. */
  emergencyTriage: "/emergency/visits/:visitId/triage",
  /** Outpatient department (OPD) waiting list. */
  opd: "/opd",
  /** Triage (vital signs) of one outpatient visit. */
  opdTriage: "/opd/visits/:visitId/triage",
  /** The clinician's consultation of one outpatient visit. */
  consultation: "/opd/visits/:visitId/consultation",
  /** The laboratory worklist. */
  laboratory: "/laboratory",
  /** One test order: specimen, results, verification. */
  labOrder: "/laboratory/orders/:orderId",
  /** The cashier's desk: shift, patients waiting to pay, refunds, receipts. */
  billing: "/billing",
  /** One visit's bill. */
  billingBill: "/billing/visits/:visitId",
  billingPrices: "/billing/prices",
  /** Every cashier shift (supervisors). */
  billingShifts: "/billing/shifts",
  facilitySettings: "/settings",
  /** One module's pages, e.g. "/modules/pharmacy". */
  facilityModule: "/modules/:moduleKey",
} as const;
