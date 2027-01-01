import { useState } from "react";
import { Save } from "lucide-react";
import { Alert, Button, ChoiceCard, Select, TextField } from "@/components/ui";
import {
  billingApi,
  CURRENCIES,
  PAYMENT_RULES,
  readAmount,
} from "@/features/facility/billing";
import type { PaymentRule } from "@/features/facility/billing";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";

/**
 * BR-BIL-10: when cash patients pay, the currency, and the most an insurer
 * or company covers per visit. Changing the payment rule is audited.
 */
export function BillingSettings({ canEdit }: { canEdit: boolean }) {
  const { t } = useTranslation();
  const { workspace, reload } = useWorkspace();
  const current = workspace.facility.billing;
  const [currency, setCurrency] = useState(current.currency);
  const [rule, setRule] = useState<PaymentRule>(current.paymentRule);
  const [limit, setLimit] = useState(String(current.accountLimitPerVisit));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    const amount = readAmount(limit === "" ? "0" : limit);
    if (Number.isNaN(amount)) {
      setError(t("billing.rule.amount"));
      return;
    }
    setIsSaving(true);
    setError("");
    setNotice("");
    try {
      await billingApi.updateSettings({
        currency,
        paymentRule: rule,
        accountLimitPerVisit: amount,
      });
      setNotice(t("settings.billing.saved"));
      reload();
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <fieldset className="space-y-2" disabled={!canEdit}>
        <legend className="mb-1 text-sm font-medium text-fg">
          {t("settings.billing.rule")}
        </legend>
        <div className="grid gap-3 md:grid-cols-2">
          {PAYMENT_RULES.map((value) => (
            <ChoiceCard
              key={value}
              type="radio"
              name="payment-rule"
              value={value}
              title={t(`settings.billing.rule.${value}`)}
              description={t(`settings.billing.rule.${value}Hint`)}
              checked={rule === value}
              disabled={!canEdit}
              onChange={() => setRule(value)}
            />
          ))}
        </div>
        <p className="text-xs text-fg-muted">
          {t("settings.billing.ruleNote")}
        </p>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="billing-currency"
          label={t("settings.billing.currency")}
          disabled={!canEdit}
          options={CURRENCIES.map((code) => ({ value: code, label: code }))}
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
        />
        <TextField
          id="billing-limit"
          label={t("settings.billing.limit")}
          hint={t("settings.billing.limitHint")}
          inputMode="numeric"
          disabled={!canEdit}
          value={limit}
          onChange={(event) => setLimit(event.target.value)}
        />
      </div>
      {error && <Alert variant="error">{error}</Alert>}
      {notice && <Alert variant="success">{notice}</Alert>}
      {canEdit && (
        <div className="flex justify-end">
          <Button type="submit" isLoading={isSaving}>
            <Save className="size-4" aria-hidden="true" />
            {t("settings.billing.save")}
          </Button>
        </div>
      )}
    </form>
  );
}
