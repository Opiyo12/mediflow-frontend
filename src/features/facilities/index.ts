/*
  The public "front door" of the facilities module (super admin only).
  Other parts of the app import from "@/features/facilities" only.
*/
export { facilitiesApi } from "./api/facilitiesApi";
export { FacilitiesTable } from "./components/FacilitiesTable";
export { FacilityStats } from "./components/FacilityStats";
export { FacilitiesPage } from "./pages/FacilitiesPage";
export { FacilityDetailsPage } from "./pages/FacilityDetailsPage";
export { NewFacilityPage } from "./pages/NewFacilityPage";
export type { Facility, FacilityStatus, FacilityType } from "./types";
