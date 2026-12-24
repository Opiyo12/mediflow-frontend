import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { Workspace } from "../types";
import { workspaceMock } from "./workspaceMock";

/*
  Server calls for the signed-in person's workspace.
  The server works out the facility from the sign-in token, so no id is sent.
*/

/** The facility, its usable modules, and the person's role there. */
async function getWorkspace(): Promise<Workspace> {
  if (USE_MOCK_API) {
    return workspaceMock.getWorkspace();
  }
  return apiRequest<Workspace>("/me/workspace");
}

export const workspaceApi = {
  getWorkspace,
};
