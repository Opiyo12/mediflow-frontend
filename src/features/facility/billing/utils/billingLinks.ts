import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";

/** "/billing/visits/vis-1" */
export function getBillUrl(visitId: string): string {
  return generatePath(ROUTES.billingBill, { visitId });
}
