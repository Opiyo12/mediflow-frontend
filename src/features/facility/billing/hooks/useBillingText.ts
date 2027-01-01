import { useLabText } from "@/features/facility/laboratory/hooks/useLabText";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { formatMoney } from "../utils/money";

/*
  How billing things read on screen:
    itemName("LAB_FBC")     -> "Full blood count (FBC)"
    itemName("CONSULT_NEW") -> "Consultation (new visit)"
    money(20000)             -> "UGX 20,000" (the facility's currency)
*/
export function useBillingText() {
  const { t, language } = useTranslation();
  const { testName } = useLabText();
  const { workspace } = useWorkspace();
  const currency = workspace.facility.billing.currency;

  function itemName(code: string): string {
    if (code.startsWith("LAB_")) return testName(code.slice(4));
    return t(`billing.item.${code}` as "billing.item.CONSULT_NEW");
  }

  function money(amount: number): string {
    return formatMoney(amount, currency, language);
  }

  return { itemName, money, currency };
}
