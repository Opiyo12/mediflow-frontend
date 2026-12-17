import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import { DetailList } from "@/components/ui";
import { getModule } from "@/features/modules";
import { usePlanPrice } from "@/features/plans";
import type { Plan } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { FACILITY_TYPE_LABELS } from "../../constants";
import type { FacilityType, RegistrationForm } from "../../types";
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
          Edit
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
        title="Facility details"
        onEdit={() => onEdit(STEP.details)}
      >
        <DetailList
          items={[
            { label: "Name", value: details.name },
            { label: "Registration no.", value: details.registrationNumber },
            {
              label: "Type",
              value: FACILITY_TYPE_LABELS[details.type as FacilityType],
            },
            { label: "Phone", value: details.phone },
            { label: "Email", value: details.email },
            { label: "Address", value: formatFullAddress(details) },
          ]}
        />
      </ReviewSection>

      <ReviewSection title="Administrator" onEdit={() => onEdit(STEP.admin)}>
        <DetailList
          items={[
            { label: "Name", value: adminAccount?.fullName },
            { label: "Email", value: adminAccount?.email },
            {
              label: "Account",
              value:
                admin.mode === "existing"
                  ? "Existing account (reused)"
                  : "New account will be created",
            },
            { label: "Role", value: "Facility Admin" },
          ]}
        />
      </ReviewSection>

      <ReviewSection
        title="Plan and deployment"
        onEdit={() => onEdit(STEP.plan)}
      >
        <DetailList
          items={[
            {
              label: "Plan",
              value: chosenPlan
                ? `${planName} · ${getPrice(chosenPlan)}`
                : planName,
            },
            { label: "Deployment", value: t(`deployment.${plan.deployment}`) },
            ...(plan.deployment === "self_hosted"
              ? [{ label: "Server address", value: plan.serverUrl }]
              : []),
          ]}
        />
      </ReviewSection>

      <ReviewSection
        title="Configuration"
        onEdit={() => onEdit(STEP.configuration)}
      >
        <DetailList
          items={[
            {
              label: "Modules",
              value: configuration.modules
                .map((key) => getModule(key).label)
                .join(", "),
            },
            {
              label: "Departments",
              value: configuration.departments.join(", "),
            },
          ]}
        />
      </ReviewSection>
    </div>
  );
}
