import { createContext } from "react";
import type { ModuleKey } from "@/features/modules";
import type { Permission } from "@/features/roles";
import type { Workspace } from "./types";

export interface WorkspaceContextValue {
  workspace: Workspace;
  /** Can the signed-in person do this here? e.g. can("staff.create") */
  can: (permission: Permission) => boolean;
  /** Does this facility have the module? e.g. hasModule("pharmacy") */
  hasModule: (key: ModuleKey) => boolean;
  /** Loads the workspace again, e.g. after adding staff (the staff count changes). */
  reload: () => void;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(
  null,
);
