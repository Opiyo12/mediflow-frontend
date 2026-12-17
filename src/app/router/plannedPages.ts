import type { ComingSoonPageProps } from "@/pages/ComingSoonPage";

/*
  Super admin pages that are in the menu but not built yet.
  Each one shows a "Coming soon" page explaining what it will do.
  When a page is built: remove it from this list and add its real route in router.tsx.

  Every super admin page is built now, so the list is empty.
  Example entry:
    {
      path: ROUTES.reports,
      title: "Analytics & Reports",
      description: "How MediFlow is used across the platform.",
      icon: ChartColumn,
      plans: ["Growth of facilities over time", "Module usage per facility"],
    }
*/
export const PLANNED_PLATFORM_PAGES: (ComingSoonPageProps & {
  path: string;
})[] = [];
