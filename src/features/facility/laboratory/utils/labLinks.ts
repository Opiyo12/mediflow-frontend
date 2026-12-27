import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";

/** "/laboratory/orders/lab-1" */
export function getLabOrderUrl(orderId: string): string {
  return generatePath(ROUTES.labOrder, { orderId });
}
