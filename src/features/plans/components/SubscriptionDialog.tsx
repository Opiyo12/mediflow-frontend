import type { Plan, SubscribedFacility } from "../types";
import { ChangePlanDialog } from "./dialogs/ChangePlanDialog";
import { ExtendTrialDialog } from "./dialogs/ExtendTrialDialog";
import { RecordPaymentDialog } from "./dialogs/RecordPaymentDialog";

/** The things the MediFlow team can do with a facility's subscription. */
export type SubscriptionAction =
  "change_plan" | "extend_trial" | "record_payment";

interface SubscriptionDialogProps {
  action: SubscriptionAction;
  facility: SubscribedFacility;
  plans: Plan[];
  onClose: () => void;
  /** Called after saving, with a message to show on the page. */
  onDone: (message: string) => void;
}

/** Opens the right dialog for the chosen subscription action. */
export function SubscriptionDialog({
  action,
  facility,
  plans,
  onClose,
  onDone,
}: SubscriptionDialogProps) {
  const currentPlan = plans.find(
    (plan) => plan.key === facility.subscription.plan,
  );

  if (action === "change_plan") {
    return (
      <ChangePlanDialog
        facility={facility}
        plans={plans}
        onClose={onClose}
        onDone={onDone}
      />
    );
  }
  if (action === "extend_trial") {
    return (
      <ExtendTrialDialog
        facility={facility}
        onClose={onClose}
        onDone={onDone}
      />
    );
  }
  if (!currentPlan) {
    return null;
  }
  return (
    <RecordPaymentDialog
      facility={facility}
      plan={currentPlan}
      onClose={onClose}
      onDone={onDone}
    />
  );
}
