import { createBrowserRouter, Navigate } from "react-router";
import { ROUTES } from "@/config/routes";
import {
  ForgotPasswordPage,
  GuestRoute,
  LoginPage,
  ProtectedRoute,
} from "@/features/auth";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import {
  FacilitiesPage,
  FacilityDetailsPage,
  NewFacilityPage,
} from "@/features/facilities";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { AppLayout } from "./layout/AppLayout";

/**
 * All pages of the app, in one place.
 * To add a module page, add it to the matching group below.
 */
export const router = createBrowserRouter([
  { path: ROUTES.home, element: <Navigate to={ROUTES.dashboard} replace /> },

  // Pages for signed-OUT visitors only
  {
    element: <GuestRoute />,
    children: [
      { path: ROUTES.login, element: <LoginPage /> },
      { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
    ],
  },

  // Pages for signed-IN users, inside the app layout (sidebar + top bar)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          // Every signed-in user
          { path: ROUTES.dashboard, element: <DashboardPage /> },

          // Super admin only
          {
            element: <ProtectedRoute allowedRoles={["super_admin"]} />,
            children: [
              { path: ROUTES.facilities, element: <FacilitiesPage /> },
              { path: ROUTES.newFacility, element: <NewFacilityPage /> },
              {
                path: ROUTES.facilityDetails,
                element: <FacilityDetailsPage />,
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
