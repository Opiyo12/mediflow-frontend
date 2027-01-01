import {
  countActiveStaff,
  getCallerWorkplace,
  getUsableModules,
} from "@/mocks/callerWorkplace";
import { fakeNetworkDelay, readMockDb } from "@/mocks/mockDb";
import type { Workspace } from "../types";

/* FAKE version of the workspace API, used while VITE_USE_MOCK_API=true. */

async function getWorkspace(): Promise<Workspace> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility, role, plan, membership } = getCallerWorkplace(database);

  return {
    facility: {
      id: facility.id,
      name: facility.name,
      phone: facility.phone,
      email: facility.email,
      logoUrl: facility.logoUrl,
      address: {
        city: facility.address.city,
        region: facility.address.region,
        country: facility.address.country,
      },
      plan,
      subscription: facility.subscription,
      staffCount: countActiveStaff(database, facility.id),
      labAllowsSelfVerification: facility.labAllowsSelfVerification,
      billing: facility.billing,
    },
    modules: getUsableModules(database, facility.modules, plan),
    role: {
      id: membership.role,
      hasFullAccess: role.hasFullAccess,
      permissions: role.permissions,
    },
  };
}

export const workspaceMock = {
  getWorkspace,
};
