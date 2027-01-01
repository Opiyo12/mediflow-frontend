import { useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  Modal,
  TextArea,
  TextField,
} from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { formatDateTimeIn } from "@/lib/format";
import { cn } from "@/lib/cn";
import { billingApi } from "../api/billingApi";
import { expectedCashOf } from "../billingRules";
import { useBillingText } from "../hooks/useBillingText";
import type { ShiftSummary } from "../types";
import { readAmount } from "../utils/money";

/**
 * The cashier's shift (BR-BIL-08): open it with the float in the drawer,
 * see what came in, and close it by counting the cash. A difference must be
 * explained and is reported to management.
 */
export function ShiftPanel({
  shift,
  onChanged,
}: {
  shift: ShiftSummary | null;
  onChanged: () => void;
}) {
  const { t, language } = useTranslation();
  const { money } = useBillingText();
  const [float, setFloat] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const [counted, setCounted] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      await action();
      setIsClosing(false);
      setCounted("");
      setNote("");
      setFloat("");
      onChanged();
    } catch (failure) {
      setError(
        isConflictError(failure)
          ? t("billing.error.changedMeanwhile")
          : getErrorMessage(failure),
      );
    } finally {
      setIsBusy(false);
    }
  }

  if (!shift) {
    const floatAmount = readAmount(float === "" ? "0" : float);
    return (
      <Card title={t("billing.shift.closedTitle")}>
        <form
          className="flex flex-wrap items-end gap-3"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (Number.isNaN(floatAmount)) {
              setError(t("billing.rule.amount"));
              return;
            }
            void run(() => billingApi.openShift(floatAmount));
          }}
        >
          <p className="w-full text-sm text-fg-muted">
            {t("billing.shift.closedHint")}
          </p>
          {error && (
            <div className="w-full">
              <Alert variant="error">{error}</Alert>
            </div>
          )}
          <TextField
            id="shift-float"
            label={t("billing.shift.float")}
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={float}
            onChange={(event) => setFloat(event.target.value)}
          />
          <Button type="submit" isLoading={isBusy}>
            <LockOpen className="size-4" aria-hidden="true" />
            {t("billing.shift.open")}
          </Button>
        </form>
      </Card>
    );
  }

  const expected = expectedCashOf(shift);
  const countedAmount = readAmount(counted);
  const difference = Number.isNaN(countedAmount)
    ? null
    : countedAmount - expected;

  return (
    <Card
      title={t("billing.shift.openTitle")}
      description={t("billing.shift.openedAt", {
        time: formatDateTimeIn(shift.openedAt, language),
      })}
      actions={
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setError("");
            setIsClosing(true);
          }}
        >
          <Lock className="size-4" aria-hidden="true" />
          {t("billing.shift.close")}
        </Button>
      }
    >
      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-5" data-shift>
        <Figure
          label={t("billing.shift.float")}
          value={money(shift.openingFloat)}
        />
        <Figure
          label={t("billing.method.cash")}
          value={money(shift.totals.cash)}
        />
        <Figure
          label={t("billing.method.mobile_money")}
          value={money(shift.totals.mobile_money)}
        />
        <Figure
          label={t("billing.method.card")}
          value={money(shift.totals.card)}
        />
        <Figure
          label={t("billing.shift.inDrawer")}
          value={money(expected)}
          isStrong
        />
      </dl>

      <Modal
        isOpen={isClosing}
        title={t("billing.shift.closeTitle")}
        onClose={() => setIsClosing(false)}
      >
        <form
          className="space-y-4 pt-2"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (Number.isNaN(countedAmount)) {
              setError(t("billing.rule.amount"));
              return;
            }
            void run(() =>
              billingApi.closeShift(
                shift.id,
                countedAmount,
                note,
                shift.updatedAt,
              ),
            );
          }}
        >
          <p className="text-sm text-fg-muted">
            {t("billing.shift.closeHint")}
          </p>
          {error && <Alert variant="error">{error}</Alert>}
          <TextField
            id="shift-counted"
            label={t("billing.shift.counted")}
            inputMode="numeric"
            autoComplete="off"
            isRequired
            value={counted}
            onChange={(event) => setCounted(event.target.value)}
          />
          {difference !== null && (
            <p
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium",
                difference === 0
                  ? "bg-success-soft text-success"
                  : "bg-danger-soft text-danger",
              )}
              data-difference={difference}
            >
              {difference === 0
                ? t("billing.shift.balanced", { amount: money(expected) })
                : t("billing.shift.difference", {
                    expected: money(expected),
                    difference: `${difference > 0 ? "+" : ""}${money(difference)}`,
                  })}
            </p>
          )}
          {difference !== null && difference !== 0 && (
            <TextArea
              id="shift-note"
              label={t("billing.shift.note")}
              hint={t("billing.shift.noteHint")}
              isRequired
              rows={2}
              maxLength={300}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsClosing(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" isLoading={isBusy}>
              {t("billing.shift.close")}
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}

function Figure({
  label,
  value,
  isStrong = false,
}: {
  label: string;
  value: string;
  isStrong?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 tabular-nums",
          isStrong ? "text-base font-semibold text-fg" : "text-fg",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
