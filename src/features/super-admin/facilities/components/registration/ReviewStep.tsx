import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import { DetailList } from "@/components/ui";
import { useModuleNames } from "@/features/modules";
import { usePlanPrice } from "@/features/plans";
import type { Plan } from "@/features/plans";
import { useTranslation } from "@/i18n";
import type { RegistrationForm } from "../../types";
import { formatFullAddress } from "../../utils/formatAddress";
import { STEP } from "../../utils/registrationForm";

interface ReviewStepProps {
  form: RegistrationForm;
  /** The chosen plan, for its name and price. */
  plan?: Plan;
  /** Jump back to a step to change it. */
  onEdit: (step: number) => void;
}

/** One summary box with an "Edit" link. */
function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <section className="rounded-xl border border-line p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          {t("facilities.wizard.edit")}
        </button>
      </div>
      {children}
    </section>
  );
}

/** Step 5: everything on one screen before saving. */
export function ReviewStep({
  form,
  plan: chosenPlan,
  onEdit,
}: ReviewStepProps) {
  const { t } = useTranslation();
  const { moduleNames } = useModuleNames();
  const getPrice = usePlanPrice();
  const { details, admin, configuration, plan } = form;
  const planName = t(`plan.${plan.plan}.name`);
  const adminAccount =
    admin.mode === "existing"
      ? admin.existingAccount
      : { fullName: admin.fullName, email: admin.email };

  return (
    <div className="space-y-4">
      <ReviewSection
        title={t("facilities.wizard.reviewDetails")}
        onEdit={() => onEdit(STEP.details)}
      >
        <DetailList
          items={[
            { label: t("facilities.field.name"), value: details.name },
            {
              label: t("facilities.field.registrationNo"),
              value: details.registrationNumber,
            },
            {
              label: t("facilities.field.type"),
              value: details.type && t(`facilityType.${details.type}`),
            },
            { label: t("facilities.field.phone"), value: details.phone },
            { label: t("facilities.field.email"), value: details.email },
            {
              label: t("facilities.field.address"),
              value: formatFullAddress(details),
            },
          ]}
        />
      </ReviewSection>

      <ReviewSection
        title={t("facilities.wizard.step.admin")}
        onEdit={() => onEdit(STEP.admin)}
      >
        <DetailList
          items={[
            {
              label: t("facilities.field.name"),
              value: adminAccount?.fullName,
            },
            { label: t("facilities.field.email"), value: adminAccount?.email },
            {
              label: t("facilities.field.account"),
              value:
                admin.mode === "existing"
                  ? t("facilities.wizard.existingAccount")
                  : t("facilities.wizard.newAccount"),
            },
            {
              label: t("facilities.field.role"),
              value: t("role.facility_admin"),
            },
          ]}
        />
      </ReviewSection>

      <ReviewSection
        title={t("facilities.wizard.reviewPlan")}
        onEdit={() => onEdit(STEP.plan)}
      >
        <DetailList
          items={[
            {
              label: t("facilities.field.plan"),
              value: chosenPlan
                ? `${planName} · ${getPrice(chosenPlan)}`
                : planName,
            },
            {
              label: t("facilities.field.deployment"),
              value: t(`deployment.${plan.deployment}`),
            },
            ...(plan.deployment === "self_hosted"
              ? [
                  {
                    label: t("facilities.field.serverAddress"),
                    value: plan.serverUrl,
                  },
                ]
              : []),
          ]}
        />
      </ReviewSection>

      <ReviewSection
        title={t("facilities.wizard.step.configuration")}
        onEdit={() => onEdit(STEP.configuration)}
      >
        <DetailList
          items={[
            {
              label: t("facilities.field.modules"),
              value: moduleNames(configuration.modules),
            },
            {
              label: t("facilities.field.departments"),
              value: configuration.departments
                .map((key) => t(`department.${key}`))
                .join(", "),
            },
          ]}
        />
      </ReviewSection>
    </div>
  );
}
