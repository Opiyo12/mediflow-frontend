import type { Plan } from "./types";

/*
  The plans MediFlow starts with. The super admin can change prices,
  limits and modules later in Subscriptions & Plans.
  Prices are placeholders until the business sets real ones.
*/
export const DEFAULT_PLANS: Plan[] = [
  {
    key: "trial",
    monthlyPrice: 0,
    staffLimit: 10,
    includesAllModules: true,
    modules: [],
    trialDays: 30,
    support: "email",
    updatedAt: "2026-08-01T08:00:00.000Z",
  },
  {
    key: "basic",
    monthlyPrice: 49,
    staffLimit: 25,
    includesAllModules: false,
    // Core modules (registration, OPD, billing) are always included.
    modules: [
      "appointments",
      "queue",
      "emergency",
      "nursing",
      "laboratory",
      "pharmacy",
      "dashboards",
    ],
    trialDays: 0,
    support: "email",
    updatedAt: "2026-08-01T08:00:00.000Z",
  },
  {
    key: "premium",
    monthlyPrice: 149,
    staffLimit: null,
    includesAllModules: true,
    modules: [],
    trialDays: 0,
    support: "priority",
    updatedAt: "2026-08-01T08:00:00.000Z",
  },
];
