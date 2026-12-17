import { useApiData } from "@/hooks/useApiData";
import { plansApi } from "../api/plansApi";
import type { PlanKey } from "../types";

/** The plans from the server, plus a helper to find one by its key. */
export function usePlans() {
  const { data, isLoading, error, reload } = useApiData(plansApi.listPlans);

  return {
    plans: data ?? [],
    isLoading: isLoading && !data,
    error,
    reload,
    getPlan: (key: PlanKey) => data?.find((plan) => plan.key === key),
  };
}
