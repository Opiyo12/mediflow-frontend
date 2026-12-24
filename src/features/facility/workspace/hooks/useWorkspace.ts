import { use } from "react";
import { WorkspaceContext } from "../WorkspaceContext";

/**
 * The facility and role of the signed-in person, on any facility page:
 *   const { workspace, can, hasModule } = useWorkspace();
 *   if (can("staff.create")) { ...show the "Add staff" button... }
 */
export function useWorkspace() {
  const value = use(WorkspaceContext);
  if (!value) {
    throw new Error("useWorkspace() only works inside FacilityLayout.");
  }
  return value;
}
