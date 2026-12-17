import { Cloud, Server } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BadgeTone } from "@/components/ui";
import type { BillingStatus, DeploymentKey, PlanKey } from "./types";

/*
  How plans and subscriptions look on screen (colours and icons).
  Their names and descriptions are in the translation files:
  "plan.basic.name", "billingStatus.overdue", "deployment.cloud", ...
*/

export const PLAN_TONES: Record<PlanKey, BadgeTone> = {
  trial: "info",
  basic: "neutral",
  premium: "accent",
};

export const BILLING_STATUS_TONES: Record<BillingStatus, BadgeTone> = {
  trial: "info",
  trial_ended: "danger",
  paid: "success",
  due_soon: "warning",
  overdue: "danger",
};

export const DEPLOYMENT_ICONS: Record<DeploymentKey, LucideIcon> = {
  cloud: Cloud,
  self_hosted: Server,
};

export const DEPLOYMENT_KEYS: DeploymentKey[] = ["cloud", "self_hosted"];
