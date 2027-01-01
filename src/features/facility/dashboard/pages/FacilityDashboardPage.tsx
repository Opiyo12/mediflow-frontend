import { Link } from "react-router";
import { Blocks, CreditCard, UserPlus, UsersRound } from "lucide-react";
import {
  Alert,
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import { getModulePageUrl } from "@/features/facility/module-pages";
import { useWorkspace } from "@/features/facility/workspace";
import {
  isModuleBuilt,
  MODULE_CATALOG,
  useModuleNames,
} from "@/features/modules";
import { BillingDetail, getBillingStatus } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { getFirstName, getGreetingKey } from "@/lib/format";
import { FrontDeskPanel } from "../components/FrontDeskPanel";

/**
 * The home page of facility staff.
 *   - Everyone: the modules they can open.
 *   - Reception (can view registration): "Front desk today", numbers and quick actions.
 *   - Facility Admin (can view staff): the facility's plan, staff and modules at a glance.
 */
export function FacilityDashboardPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { moduleName, moduleDescription } = useModuleNames();
  const { workspace, can } = useWorkspace();
  const { facility, role } = workspace;

  const myModules = MODULE_CATALOG.filter(
    (module) =>
      workspace.modules.includes(module.key) &&
      isModuleBuilt(module.key) &&
      can(`${module.key}.view`),
  );
  const isAdmin = can("staff.view");
  const { staffCount } = facility;
  const { staffLimit } = facility.plan;
  const planName = t(`plan.${facility.plan.key}.name`);
  const billingStatus = getBillingStatus(facility.subscription);
  const isFull = staffLimit !== null && staffCount >= staffLimit;

  return (
    <>
      <title>{`${t("dashboard.pageTitle")} | MediFlow`}</title>
      <PageHeader
        title={t(getGreetingKey(), {
          name: getFirstName(user?.fullName ?? ""),
        })}
        description={t("dashboard.facility.roleAt", {
          role: t(`role.${role.id}`),
          facility: facility.name,
        })}
        actions={
          <>
            {can("staff.create") && (
              <ButtonLink to={ROUTES.facilityStaff} variant="secondary">
                <UsersRound className="size-4" aria-hidden="true" />
                {t("dashboard.facility.manageStaff")}
              </ButtonLink>
            )}
            {can("registration.create") && (
              <ButtonLink to={ROUTES.newPatient}>
                <UserPlus className="size-4" aria-hidden="true" />
                {t("patients.register")}
              </ButtonLink>
            )}
          </>
        }
      />

      <div className="space-y-6">
        {isAdmin && (
          <>
            {(billingStatus === "overdue" ||
              billingStatus === "trial_ended") && (
              <Alert variant="error">
                {t("dashboard.facility.billingProblem")}
              </Alert>
            )}
            {isFull && (
              <Alert variant="warning">
                {t("staff.limit.reached", { plan: planName })}
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                label={t("dashboard.facility.staff")}
                value={
                  staffLimit === null
                    ? staffCount
                    : `${staffCount} / ${staffLimit}`
                }
                icon={UsersRound}
                tone={isFull ? "warning" : "primary"}
                hint={
                  staffLimit === null
                    ? t("dashboard.facility.noLimit")
                    : t("dashboard.facility.limitHint", { plan: planName })
                }
                to={ROUTES.facilityStaff}
              />
              <StatCard
                label={t("dashboard.facility.modules")}
                value={workspace.modules.length}
                icon={Blocks}
                tone="success"
                hint={t("dashboard.facility.modulesHint")}
              />
              <StatCard
                label={t("dashboard.facility.plan")}
                value={planName}
                icon={CreditCard}
                tone={
                  billingStatus === "overdue" || billingStatus === "trial_ended"
                    ? "danger"
                    : billingStatus === "due_soon"
                      ? "warning"
                      : "neutral"
                }
                hint={t(`billingStatus.${billingStatus}`)}
              />
            </div>
            <p className="-mt-2 text-xs text-fg-muted">
              <BillingDetail subscription={facility.subscription} />
            </p>
          </>
        )}

        {can("registration.view") && <FrontDeskPanel />}

        <Card
          title={t("dashboard.facility.yourModules")}
          description={t("dashboard.facility.yourModulesHint")}
        >
          {myModules.length === 0 ? (
            <EmptyState
              icon={Blocks}
              title={t("dashboard.facility.noModulesTitle")}
              description={t("dashboard.facility.noModulesDescription")}
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {myModules.map((module, index) => {
                const Icon = module.icon;
                return (
                  <li
                    key={module.key}
                    className="motion-safe:animate-slide-up"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <Link
                      to={getModulePageUrl(module.key)}
                      className="flex h-full gap-3 rounded-xl border border-line p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-fg">
                          {moduleName(module.key)}
                        </span>
                        <span className="mt-0.5 block text-xs text-fg-muted">
                          {moduleDescription(module.key)}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
