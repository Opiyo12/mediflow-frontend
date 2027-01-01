import { Alert, Badge, Card, LoadingState, PageHeader } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatDateTimeIn } from "@/lib/format";
import { billingApi } from "../api/billingApi";
import { expectedCashOf } from "../billingRules";
import { useBillingText } from "../hooks/useBillingText";

/**
 * Every cashier shift (billing.approve), newest first: what came in by
 * method, the cash expected and counted, and any difference (BR-BIL-08).
 * Where management sees cash going missing.
 */
export function ShiftsPage() {
  const { t, language } = useTranslation();
  const { money } = useBillingText();
  const { data, error } = useApiData(billingApi.listShifts);
  const backLink = { to: ROUTES.billing, label: t("billing.title") };

  return (
    <>
      <title>{`${t("billing.shifts.title")} | MediFlow`}</title>
      <PageHeader
        title={t("billing.shifts.title")}
        description={t("billing.shifts.description")}
        backLink={backLink}
      />
      {error && <Alert variant="error">{error}</Alert>}
      {!data && !error && <LoadingState label={t("billing.loading")} />}
      {data && (
        <Card padded={false}>
          {data.length === 0 ? (
            <p className="px-5 py-4 text-sm text-fg-muted">
              {t("billing.shifts.none")}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs text-fg-muted">
                    <th className="px-5 py-2 font-medium">
                      {t("billing.shifts.cashier")}
                    </th>
                    <th className="px-3 py-2 font-medium">
                      {t("billing.shifts.period")}
                    </th>
                    <th className="px-3 py-2 text-right font-medium">
                      {t("billing.method.cash")}
                    </th>
                    <th className="px-3 py-2 text-right font-medium">
                      {t("billing.method.mobile_money")}
                    </th>
                    <th className="px-3 py-2 text-right font-medium">
                      {t("billing.method.card")}
                    </th>
                    <th className="px-3 py-2 text-right font-medium">
                      {t("billing.shifts.expected")}
                    </th>
                    <th className="px-3 py-2 text-right font-medium">
                      {t("billing.shifts.counted")}
                    </th>
                    <th className="px-5 py-2 text-right font-medium">
                      {t("billing.shifts.difference")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.map((shift) => (
                    <tr key={shift.id} data-shift-row={shift.cashierName}>
                      <td className="px-5 py-2.5 font-medium text-fg">
                        {shift.cashierName}
                      </td>
                      <td className="px-3 py-2.5 text-fg-muted">
                        {formatDateTimeIn(shift.openedAt, language)}
                        {" → "}
                        {shift.closedAt ? (
                          formatDateTimeIn(shift.closedAt, language)
                        ) : (
                          <Badge tone="success">
                            {t("billing.shifts.open")}
                          </Badge>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {money(shift.totals.cash)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {money(shift.totals.mobile_money)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {money(shift.totals.card)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {money(shift.expectedCash ?? expectedCashOf(shift))}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {shift.countedCash === null
                          ? "—"
                          : money(shift.countedCash)}
                      </td>
                      <td
                        className={cn(
                          "px-5 py-2.5 text-right font-semibold tabular-nums",
                          shift.difference === null || shift.difference === 0
                            ? "text-fg"
                            : "text-danger",
                        )}
                        title={shift.closeNote || undefined}
                      >
                        {shift.difference === null
                          ? "—"
                          : `${shift.difference > 0 ? "+" : ""}${money(shift.difference)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </>
  );
}
