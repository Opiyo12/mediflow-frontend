import { useTranslation } from "@/i18n";
import type { LabParameter, ResultValue } from "../types";

/*
  How laboratory things read on screen, in the chosen language:
    valueText(parameter, "positive") -> "Positive"
    valueText(parameter, "12.4")     -> "12.4 g/dL"
*/
export function useLabText() {
  const { t } = useTranslation();

  function testName(code: string): string {
    return t(`lab.test.${code}` as "lab.test.FBC");
  }

  function parameterName(code: string): string {
    return t(`lab.param.${code}` as "lab.param.HB");
  }

  function choiceText(code: string): string {
    return t(`lab.choice.${code}` as "lab.choice.negative");
  }

  function specimenText(code: string): string {
    return t(`lab.specimen.${code}` as "lab.specimen.serum");
  }

  function valueText(parameter: LabParameter | undefined, value: string) {
    if (value === "") return "—";
    if (parameter?.kind === "choice") return choiceText(value);
    if (parameter?.kind === "numeric") return `${value} ${parameter.unit}`;
    return value;
  }

  /** "Haemoglobin 6.2 g/dL (LL)" for a short summary line. */
  function resultLine(
    parameter: LabParameter | undefined,
    result: ResultValue,
  ) {
    const flag = result.flag ? ` (${result.flag})` : "";
    return `${parameterName(result.parameterCode)} ${valueText(parameter, result.value)}${flag}`;
  }

  return {
    testName,
    parameterName,
    choiceText,
    specimenText,
    valueText,
    resultLine,
  };
}
