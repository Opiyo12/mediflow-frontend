import { findLabTest } from "../labCatalog";
import { useLabText } from "../hooks/useLabText";
import type { ResultValue } from "../types";
import { ResultFlagBadge } from "./LabBadges";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";

/** The results of one test: value, flag and the range it was judged against. */
export function ResultTable({
  testCode,
  results,
}: {
  testCode: string;
  results: ResultValue[];
}) {
  const { t } = useTranslation();
  const { parameterName, valueText } = useLabText();
  const test = findLabTest(testCode);

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-fg-muted">
          <th className="py-1 pr-3 font-medium">{t("lab.result.parameter")}</th>
          <th className="py-1 pr-3 font-medium">{t("lab.result.value")}</th>
          <th className="py-1 pr-3 font-medium">{t("lab.result.flag")}</th>
          <th className="py-1 font-medium">{t("lab.result.range")}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {results.map((result) => {
          const parameter = test?.parameters.find(
            (item) => item.code === result.parameterCode,
          );
          const isCritical = result.flag === "LL" || result.flag === "HH";
          return (
            <tr key={result.parameterCode} data-result={result.parameterCode}>
              <td className="py-1.5 pr-3 text-fg">
                {parameterName(result.parameterCode)}
              </td>
              <td
                className={cn(
                  "py-1.5 pr-3",
                  result.flag ? "font-semibold" : "",
                  isCritical ? "text-danger" : "text-fg",
                )}
              >
                {valueText(parameter, result.value)}
              </td>
              <td className="py-1.5 pr-3">
                <ResultFlagBadge flag={result.flag} />
              </td>
              <td className="py-1.5 text-fg-muted">
                {result.rangeText
                  ? `${result.rangeText}${parameter?.kind === "numeric" ? ` ${parameter.unit}` : ""}`
                  : "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
