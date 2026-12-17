import { ChoiceCard, TextField } from "@/components/ui";
import {
  DEPLOYMENT_ICONS,
  DEPLOYMENT_KEYS,
  PlanFeatures,
  usePlanPrice,
} from "@/features/plans";
import type { Plan } from "@/features/plans";
import { useTranslation } from "@/i18n";
import type { FormErrors } from "@/lib/validation";
import type { PlanValues } from "../../types";

interface PlanStepProps {
  values: PlanValues;
  errors: FormErrors<PlanValues>;
  onChange: (values: PlanValues) => void;
  /** The plans from Subscriptions & Plans, with their current prices. */
  plans: Plan[];
}

/** Step 3: the subscription plan and where MediFlow runs. */
export function PlanStep({ values, errors, onChange, plans }: PlanStepProps) {
  const { t } = useTranslation();
  const getPrice = usePlanPrice();

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-sm font-semibold text-fg">
          {t("sub.plan")}
        </legend>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {plans.map((plan) => (
            <ChoiceCard
              key={plan.key}
              type="radio"
              name="plan"
              title={t(`plan.${plan.key}.name`)}
              description={t(`plan.${plan.key}.description`)}
              checked={values.plan === plan.key}
              onChange={() => onChange({ ...values, plan: plan.key })}
            >
              <p className="mt-3 text-base font-semibold text-fg">
                {getPrice(plan)}
              </p>
              <div className="mt-3">
                <PlanFeatures plan={plan} size="xs" />
              </div>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-fg">
          {t("sub.hosting")}
        </legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DEPLOYMENT_KEYS.map((key) => (
            <ChoiceCard
              key={key}
              type="radio"
              name="deployment"
              title={t(`deployment.${key}`)}
              description={t(`deployment.${key}.description`)}
              icon={DEPLOYMENT_ICONS[key]}
              checked={values.deployment === key}
              onChange={() => onChange({ ...values, deployment: key })}
            />
          ))}
        </div>

        {values.deployment === "self_hosted" && (
          <TextField
            id="serverUrl"
            label={t("sub.serverUrl")}
            type="url"
            placeholder="https://mediflow.yourfacility.com"
            hint="Where the facility's own MediFlow server can be reached."
            value={values.serverUrl}
            onChange={(event) =>
              onChange({ ...values, serverUrl: event.target.value })
            }
            error={errors.serverUrl}
            className="mt-5 motion-safe:animate-fade-in"
          />
        )}
      </fieldset>
    </div>
  );
}
