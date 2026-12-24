/*
  The public "front door" of the facility workspace:
  the signed-in person's facility, its modules, and what their role may do.
*/
export { workspaceApi } from "./api/workspaceApi";
export { FacilityLogo } from "./components/FacilityLogo";
export { RequirePermission } from "./components/RequirePermission";
export { WorkspaceProvider } from "./components/WorkspaceProvider";
export { useWorkspace } from "./hooks/useWorkspace";
export type { Workspace } from "./types";
