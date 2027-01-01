import { Badge } from "@/components/ui";
import type { BadgeTone } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { Charge, ChargeStatus } from "../types";

const TONES: Record<ChargeStatus, BadgeTone> = {
  unpaid: "warning",
  paid: "success",
  on_account: "info",
  waived: "accent",
  void: "neutral",
  refund_due: "danger",
  refunded: "neutral",
};

/** Unpaid / Paid / On account... A refund waiting for approval says so. */
export function ChargeStatusBadge({
  charge,
}: {
  charge: Pick<Charge, "status" | "refundApprovedBy">;
}) {
  const { t } = useTranslation();
  const isApproved = charge.status === "refund_due" && charge.refundApprovedBy;
  return (
    <Badge tone={TONES[charge.status]}>
      {isApproved
        ? t("billing.status.refund_approved")
        : t(`billing.status.${charge.status}`)}
    </Badge>
  );
}

/** "Awaiting payment": a service held until the cashier is paid (BR-BIL-03). */
export function PaymentHoldChip() {
  const { t } = useTranslation();
  return (
    <span
      className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning"
      data-payment-hold
    >
      {t("billing.awaitingPayment")}
    </span>
  );
}
