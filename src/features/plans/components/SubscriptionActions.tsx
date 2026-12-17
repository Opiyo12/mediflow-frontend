import { ArrowUpDown, CalendarPlus, Wallet } from "lucide-react";
import { Button } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { Subscription } from "../types";
import type { SubscriptionAction } from "./SubscriptionDialog";

interface SubscriptionActionsProps {
  subscription: Subscription;
  onAction: (action: SubscriptionAction) => void;
  size?: "sm" | "md";
}

/**
 * The buttons for one subscription:
 *   trial      -> "Extend trial" + "Choose a plan"
 *   paid plans -> "Record payment" + "Change plan"
 */
export function SubscriptionActions({
  subscription,
  onAction,
  size = "md",
}: SubscriptionActionsProps) {
  const { t } = useTranslation();
  const isTrial = subscription.plan === "trial";

  return (
    <div className="flex flex-wrap gap-2">
      {isTrial ? (
        <Button
          size={size}
          variant="secondary"
          onClick={() => onAction("extend_trial")}
        >
          <CalendarPlus className="size-4" aria-hidden="true" />
          {t("sub.extendTrial")}
        </Button>
      ) : (
        <Button
          size={size}
          variant="secondary"
          onClick={() => onAction("record_payment")}
        >
          <Wallet className="size-4" aria-hidden="true" />
          {t("sub.recordPayment")}
        </Button>
      )}
      <Button
        size={size}
        variant="ghost"
        onClick={() => onAction("change_plan")}
      >
        <ArrowUpDown className="size-4" aria-hidden="true" />
        {isTrial ? t("sub.choosePlan") : t("sub.changePlan")}
      </Button>
    </div>
  );
}
