/*
  The public "front door" of the facilities module (super admin only).
  Other parts of the app import from "@/features/super-admin/facilities" only.
*/
export { facilitiesApi } from "./api/facilitiesApi";
export { FacilitiesTable } from "./components/FacilitiesTable";
export { FacilityStats } from "./components/FacilityStats";
export { FacilityStatusBadge } from "./components/FacilityStatusBadge";
export { FacilitiesPage } from "./pages/FacilitiesPage";
export { FacilityDetailsPage } from "./pages/FacilityDetailsPage";
export { RegisterFacilityPage } from "./pages/RegisterFacilityPage";
export { getFacilitiesUrl, getFacilityUrl } from "./utils/facilityLinks";
export { formatLocation } from "./utils/formatAddress";
export type { Facility, FacilityStatus, FacilityType, PlanKey } from "./types";
