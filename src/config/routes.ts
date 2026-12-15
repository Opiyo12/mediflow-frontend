/**
 * Every URL in the app lives here.
 * Use `ROUTES.login` instead of typing "/login" by hand, so a URL
 * only ever needs to change in one place.
 *
 * For URLs with a parameter, build the link with React Router's generatePath:
 *   generatePath(ROUTES.facilityDetails, { facilityId: "fac-1" })  ->  "/facilities/fac-1"
 */
export const ROUTES = {
  home: "/",
  login: "/login",
  forgotPassword: "/forgot-password",
  dashboard: "/dashboard",

  // Platform (super admin)
  facilities: "/facilities",
  newFacility: "/facilities/new",
  facilityDetails: "/facilities/:facilityId",
} as const;
