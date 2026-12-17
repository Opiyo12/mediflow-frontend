import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";
import type { GlobalUser, UserStatus, Workplace } from "../types";

/** The workplaces where the person can sign in today: still working there, facility active. */
export function getActiveWorkplaces(user: GlobalUser): Workplace[] {
  return user.workplaces.filter(
    (workplace) =>
      workplace.status === "active" && workplace.facilityStatus === "active",
  );
}

/** Can the person sign in? (See UserStatus for what each value means.) */
export function getUserStatus(user: GlobalUser): UserStatus {
  if (user.isLocked) return "locked";
  if (user.isSuperAdmin) return "active";
  return getActiveWorkplaces(user).length > 0 ? "active" : "no_access";
}

/** The link to a person's details page, e.g. "/platform/users/acc-2". */
export function getUserUrl(accountId: string): string {
  return generatePath(ROUTES.userDetails, { accountId });
}
