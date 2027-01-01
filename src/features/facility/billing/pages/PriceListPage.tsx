import { useState } from "react";
import { Save, Search } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  LoadingState,
  PageHeader,
  TextField,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatDateIn } from "@/lib/format";
import { billingApi } from "../api/billingApi";
import type { PriceListRow } from "../api/billingApi";
import { checkPrice } from "../billingRules";
import { useBillingText } from "../hooks/useBillingText";
import { readAmount } from "../utils/money";

/**
 * The facility's price list (BR-BIL-09). Management (billing.edit) sets the
 * prices; everyone in billing can read them. A new price is used for new
 * charges only. Items with no price are flagged: they are charged at 0.
 */
export function PriceListPage() {
  const { t } = useTranslation();
  const { can } = useWorkspace();
  const { data, error, reload } = useApiData(billingApi.getPriceList);
  const [search, setSearch] = useState("");
  const { itemName } = useBillingText();
  const canEdit = can("billing.edit");
  const backLink = { to: ROUTES.billing, label: t("billing.title") };

  const text = search.trim().toLowerCase();
  const shown = (data ?? []).filter(
    (row) =>
      text === "" ||
      itemName(row.code).toLowerCase().includes(text) ||
      row.code.toLowerCase().includes(text),
  );
  const missing = (data ?? []).filter((row) => row.price === null).length;

  return (
    <>
      <title>{`${t("billing.prices.title")} | MediFlow`}</title>
      <PageHeader
        title={t("billing.prices.title")}
        description={
          canEdit
            ? t("billing.prices.description")
            : t("billing.prices.readOnly")
        }
        backLink={backLink}
      />
      <div className="space-y-6">
        {error && <Alert variant="error">{error}</Alert>}
        {missing > 0 && (
          <Alert variant="warning">
            {t("billing.prices.missing", { count: missing })}
          </Alert>
        )}
        <div className="max-w-sm">
          <TextField
            id="price-search"
            label={t("billing.prices.search")}
            hideLabel
            icon={Search}
            placeholder={t("billing.prices.search")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {!data && !error && <LoadingState label={t("billing.loading")} />}
        {data &&
          (["service", "lab"] as const).map((kind) => {
            const rows = shown.filter((row) => row.kind === kind);
            if (rows.length === 0) return null;
            return (
              <Card
                key={kind}
                title={t(`billing.prices.kind.${kind}`)}
                padded={false}
              >
                <ul className="divide-y divide-line">
                  {rows.map((row) => (
                    <PriceRow
                      key={row.code}
                      row={row}
                      canEdit={canEdit}
                      onSaved={reload}
                    />
                  ))}
                </ul>
              </Card>
            );
          })}
      </div>
    </>
  );
}

/** One item: its name, its price, and (for management) a way to change it. */
function PriceRow({
  row,
  canEdit,
  onSaved,
}: {
  row: PriceListRow;
  canEdit: boolean;
  onSaved: () => void;
}) {
  const { t, language } = useTranslation();
  const { itemName, money, currency } = useBillingText();
  const [value, setValue] = useState(
    row.price === null ? "" : String(row.price),
  );
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const amount = readAmount(value);
  const hasChanged = value.trim() !== "" && amount !== row.price;

  async function save() {
    const issue = Number.isNaN(amount)
      ? {
          message: "billing.rule.price" as const,
          values: { max: "100,000,000" },
        }
      : checkPrice(amount);
    if (issue) {
      setError(t(issue.message, issue.values));
      return;
    }
    setIsSaving(true);
    setError("");
    try {
      await billingApi.setPrice(row.code, amount);
      onSaved();
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <li
      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3"
      data-price={row.code}
    >
      <div className="min-w-0 flex-1">
        <p className="font-medium text-fg">{itemName(row.code)}</p>
        <p className="text-xs text-fg-muted">
          {row.updatedAt
            ? t("billing.prices.changedBy", {
                name: row.updatedBy,
                date: formatDateIn(row.updatedAt, language),
              })
            : row.code}
        </p>
      </div>
      {row.price === null && (
        <Badge tone="warning">{t("billing.prices.noPrice")}</Badge>
      )}
      {row.price === 0 && <Badge tone="info">{t("billing.prices.free")}</Badge>}
      {canEdit ? (
        <form
          className="flex items-start gap-2"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="w-36">
            <TextField
              id={`price-${row.code}`}
              label={t("billing.prices.price")}
              hideLabel
              inputMode="numeric"
              autoComplete="off"
              endAdornment={
                <span className="text-xs text-fg-muted">{currency}</span>
              }
              value={value}
              error={error || undefined}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>
          <Button
            type="submit"
            size="sm"
            variant={hasChanged ? "primary" : "secondary"}
            disabled={!hasChanged}
            isLoading={isSaving}
            className="mt-1"
          >
            <Save className="size-4" aria-hidden="true" />
            {t("billing.prices.save")}
          </Button>
        </form>
      ) : (
        <span className="font-medium text-fg tabular-nums">
          {row.price === null ? "—" : money(row.price)}
        </span>
      )}
    </li>
  );
}
