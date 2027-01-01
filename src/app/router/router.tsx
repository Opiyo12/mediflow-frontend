import { createBrowserRouter } from "react-router";
import { ROUTES } from "@/config/routes";
import {
  FACILITY_ROLES,
  ForgotPasswordPage,
  GuestRoute,
  HomeRedirect,
  LoginPage,
  ProtectedRoute,
} from "@/features/auth";
import { FacilityDashboardPage } from "@/features/facility/dashboard";
import {
  BillPage,
  CashierPage,
  PriceListPage,
  ShiftsPage,
} from "@/features/facility/billing";
import { EmergencyBoardPage } from "@/features/facility/emergency";
import { LabOrderPage, LabWorklistPage } from "@/features/facility/laboratory";
import { FacilityModulePage } from "@/features/facility/module-pages";
import { ConsultationPage, OpdBoardPage } from "@/features/facility/opd";
import {
  EditPatientPage,
  OpenPatientByMrnPage,
  PatientRecordPage,
  PatientsPage,
  RegisterPatientPage,
} from "@/features/facility/patients";
import { FacilitySettingsPage } from "@/features/facility/settings";
import { StaffPage } from "@/features/facility/staff";
import { TriagePage } from "@/features/facility/visits";
import { RequirePermission } from "@/features/facility/workspace";
import { AuditLogsPage } from "@/features/super-admin/audit-logs";
import { PlatformDashboardPage } from "@/features/super-admin/dashboard";
import {
  FacilitiesPage,
  FacilityDetailsPage,
  RegisterFacilityPage,
} from "@/features/super-admin/facilities";
import { ModuleManagementPage } from "@/features/super-admin/modules";
import { ReportsPage } from "@/features/super-admin/reports";
import { RolesPermissionsPage } from "@/features/super-admin/roles";
import { SubscriptionsPage } from "@/features/super-admin/subscriptions";
import { SupportPage, TicketDetailsPage } from "@/features/super-admin/support";
import { GlobalUsersPage, UserDetailsPage } from "@/features/super-admin/users";
import { ComingSoonPage } from "@/pages/ComingSoonPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { AuthLayout } from "../layouts/AuthLayout";
import { FacilityLayout } from "../layouts/FacilityLayout";
import { SuperAdminLayout } from "../layouts/SuperAdminLayout";
import { PLANNED_PLATFORM_PAGES } from "./plannedPages";

/**
 * All pages of the app, in three groups:
 *   1. Signed-out pages (login)         -> AuthLayout
 *   2. Super admin pages (/platform/..) -> SuperAdminLayout
 *   3. Facility staff pages             -> FacilityLayout
 * To add a page, add it to its group (and to that layout's menu).
 */
export const router = createBrowserRouter([
  // 1. Pages for signed-OUT visitors only
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: ROUTES.login, element: <LoginPage /> },
          { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
        ],
      },
    ],
  },

  // Pages for signed-IN users
  {
    element: <ProtectedRoute />,
    children: [
      // "/" sends each user to their own home page
      { path: ROUTES.home, element: <HomeRedirect /> },

      // 2. Super admin
      {
        element: <ProtectedRoute allowedRoles={["super_admin"]} />,
        children: [
          {
            element: <SuperAdminLayout />,
            children: [
              {
                path: ROUTES.platformDashboard,
                element: <PlatformDashboardPage />,
              },
              { path: ROUTES.facilities, element: <FacilitiesPage /> },
              { path: ROUTES.newFacility, element: <RegisterFacilityPage /> },
              {
                path: ROUTES.facilityDetails,
                element: <FacilityDetailsPage />,
              },
              {
                path: ROUTES.moduleManagement,
                element: <ModuleManagementPage />,
              },
              {
                path: ROUTES.rolesPermissions,
                element: <RolesPermissionsPage />,
              },
              { path: ROUTES.globalUsers, element: <GlobalUsersPage /> },
              { path: ROUTES.userDetails, element: <UserDetailsPage /> },
              { path: ROUTES.subscriptions, element: <SubscriptionsPage /> },
              { path: ROUTES.reports, element: <ReportsPage /> },
              { path: ROUTES.auditLogs, element: <AuditLogsPage /> },
              { path: ROUTES.support, element: <SupportPage /> },
              { path: ROUTES.supportTicket, element: <TicketDetailsPage /> },
              // Menu items whose pages are not built yet
              ...PLANNED_PLATFORM_PAGES.map((page) => ({
                path: page.path,
                element: <ComingSoonPage {...page} />,
              })),
            ],
          },
        ],
      },

      // 3. Facility staff
      {
        element: <ProtectedRoute allowedRoles={FACILITY_ROLES} />,
        children: [
          {
            element: <FacilityLayout />,
            children: [
              {
                path: ROUTES.facilityDashboard,
                element: <FacilityDashboardPage />,
              },
              {
                path: ROUTES.facilityStaff,
                element: (
                  <RequirePermission permission="staff.view">
                    <StaffPage />
                  </RequirePermission>
                ),
              },
              // Patient registration (a core module, so every facility has it)
              {
                path: ROUTES.patients,
                element: (
                  <RequirePermission permission="registration.view">
                    <PatientsPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.newPatient,
                element: (
                  <RequirePermission permission="registration.create">
                    <RegisterPatientPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.patientRecord,
                element: (
                  <RequirePermission permission="registration.view">
                    <PatientRecordPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.patientByMrn,
                element: (
                  <RequirePermission permission="registration.view">
                    <OpenPatientByMrnPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.facilitySettings,
                element: (
                  <RequirePermission permission="settings.view">
                    <FacilitySettingsPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.editPatient,
                element: (
                  <RequirePermission permission="registration.edit">
                    <EditPatientPage />
                  </RequirePermission>
                ),
              },
              // Emergency & casualty (an optional module)
              {
                path: ROUTES.emergency,
                element: (
                  <RequirePermission
                    permission="emergency.view"
                    module="emergency"
                  >
                    <EmergencyBoardPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.emergencyTriage,
                element: (
                  <RequirePermission
                    permission="emergency.edit"
                    module="emergency"
                  >
                    <TriagePage />
                  </RequirePermission>
                ),
              },
              // Outpatient department (a core module)
              {
                path: ROUTES.opd,
                element: (
                  <RequirePermission permission="opd.view" module="opd">
                    <OpdBoardPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.opdTriage,
                element: (
                  <RequirePermission permission="opd.edit" module="opd">
                    <TriagePage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.consultation,
                element: (
                  <RequirePermission permission="opd.edit" module="opd">
                    <ConsultationPage />
                  </RequirePermission>
                ),
              },
              // Laboratory
              {
                path: ROUTES.laboratory,
                element: (
                  <RequirePermission
                    permission="laboratory.view"
                    module="laboratory"
                  >
                    <LabWorklistPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.labOrder,
                element: (
                  <RequirePermission
                    permission="laboratory.view"
                    module="laboratory"
                  >
                    <LabOrderPage />
                  </RequirePermission>
                ),
              },
              // Billing (a core module)
              {
                path: ROUTES.billing,
                element: (
                  <RequirePermission permission="billing.view" module="billing">
                    <CashierPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.billingBill,
                element: (
                  <RequirePermission permission="billing.view" module="billing">
                    <BillPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.billingPrices,
                element: (
                  <RequirePermission permission="billing.view" module="billing">
                    <PriceListPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.billingShifts,
                element: (
                  <RequirePermission
                    permission="billing.approve"
                    module="billing"
                  >
                    <ShiftsPage />
                  </RequirePermission>
                ),
              },
              {
                path: ROUTES.facilityModule,
                element: <FacilityModulePage />,
              },
            ],
          },
        ],
      },
    ],
  },

  // Any unknown URL
  { path: "*", element: <NotFoundPage /> },
]);
