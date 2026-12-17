import { Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatDateIn, formatTimeAgo } from "@/lib/format";
import { BILLING_STATUS_TONES } from "../display";
import { getBillingStatus } from "../planRules";
import type { Subscription } from "../types";

/** Where the facility is with paying, e.g. "Overdue". */
export function BillingStatusBadge({
  subscription,
}: {
  subscription: Subscription;
}) {
  const { t } = useTranslation();
  const status = getBillingStatus(subscription);
  return (
    <Badge tone={BILLING_STATUS_TONES[status]}>
      {t(`billingStatus.${status}`)}
    </Badge>
  );
}

/**
 * One line that explains the billing status,
 * e.g. "Trial ends in 5 days" or "Paid until 2 Mar 2027".
 */
export function BillingDetail({
  subscription,
}: {
  subscription: Subscription;
}) {
  const { t, language } = useTranslation();
  const status = getBillingStatus(subscription);
  const date = formatDateIn(subscription.endsAt, language);
  const when = formatTimeAgo(subscription.endsAt, language);

  const text = {
    trial: t("billing.trialEnds", { when }),
    trial_ended: t("billing.trialEnded", { when }),
    paid: t("billing.paidUntil", { date }),
    due_soon: t("billing.due", { when }),
    overdue: t("billing.overdue", { date }),
  }[status];

  return <span className="text-xs text-fg-muted">{text}</span>;
}
