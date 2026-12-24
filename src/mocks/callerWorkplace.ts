// Imported from the files directly (not the features' index files) to avoid import loops.
import { loadSession } from "@/features/auth/utils/sessionStorage";
import { MODULE_CATALOG } from "@/features/modules/catalog";
import type { ModuleKey } from "@/features/modules/types";
import { isModuleInPlan } from "@/features/plans/planRules";
import type { Plan } from "@/features/plans/types";
import type { Permission } from "@/features/roles/types";
import type { MockDatabase, RoleRecord } from "./mockDb";

/*
  For the facility-side mock APIs: who is calling, and what may they do?
  A real server reads this from the sign-in token. The mock reads the saved session.

  Every facility API checks the caller here first, so a person can never
  reach another facility's data or do something their role doesn't allow,
  even if they type a URL by hand.
*/

/** The signed-in person, at the facility they signed in to. */
export function getCallerWorkplace(database: MockDatabase) {
  const user = loadSession()?.user;
  const account = database.accounts.find((item) => item.id === user?.id);
  if (!user?.facility || !account || account.isLocked) {
    throw new Error("Please sign in again.");
  }

  const facilityId = user.facility.id;
  const membership = database.memberships.find(
    (item) =>
      item.accountId === account.id &&
      item.facilityId === facilityId &&
      item.status === "active",
  );
  const facility = database.facilities.find((item) => item.id === facilityId);
  const role = database.roles.find((item) => item.id === membership?.role);

  if (!membership || !facility || !role) {
    throw new Error(
      "You no longer have access to this facility. Please sign in again.",
    );
  }
  if (facility.status !== "active") {
    throw new Error("This facility is not active. Please sign in again.");
  }

  const plan = database.plans.find(
    (item) => item.key === facility.subscription.plan,
  ) as Plan;

  return { account, membership, facility, role, plan };
}

/** Can someone with this role do this? */
export function roleCan(role: RoleRecord, permission: Permission): boolean {
  return role.hasFullAccess || role.permissions.includes(permission);
}

/** Like getCallerWorkplace, but also stops when the caller's role lacks the permission. */
export function requirePermission(
  database: MockDatabase,
  permission: Permission,
) {
  const workplace = getCallerWorkplace(database);
  if (!roleCan(workplace.role, permission)) {
    throw new Error("Your role doesn't allow this.");
  }
  return workplace;
}

/**
 * The modules a facility can use right now. A module must be:
 *   chosen for the facility (core modules always are),
 *   switched on for the whole platform (Module Management),
 *   and included in the facility's plan.
 */
export function getUsableModules(
  database: MockDatabase,
  facilityModules: ModuleKey[],
  plan: Plan,
): ModuleKey[] {
  return MODULE_CATALOG.filter(
    (module) =>
      (module.isCore || facilityModules.includes(module.key)) &&
      (module.isCore || database.enabledModules.includes(module.key)) &&
      isModuleInPlan(plan, module.key),
  ).map((module) => module.key);
}

/** How many people work at the facility (active memberships). */
export function countActiveStaff(
  database: MockDatabase,
  facilityId: string,
): number {
  return database.memberships.filter(
    (item) => item.facilityId === facilityId && item.status === "active",
  ).length;
}

/**
 * Like requirePermission, but also stops when the module is not usable at the
 * caller's facility (not chosen, switched off for the platform, or not in the plan).
 * The menu already hides such modules; this stops a hand-typed request too.
 */
export function requireModulePermission(
  database: MockDatabase,
  module: ModuleKey,
  permission: Permission,
) {
  const workplace = requirePermission(database, permission);
  const usable = getUsableModules(
    database,
    workplace.facility.modules,
    workplace.plan,
  );
  if (!usable.includes(module)) {
    throw new Error("This module is not switched on for your facility.");
  }
  return workplace;
}
