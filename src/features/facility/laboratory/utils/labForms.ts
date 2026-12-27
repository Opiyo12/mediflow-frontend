import type { CriticalCallInput, ResultInput } from "../types";

/** "2026-12-26T14:05" for a datetime-local field, in local time. */
export function toLocalInputValue(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** A blank critical-result call, timed now (BR-LAB-08). */
export function emptyCall(): CriticalCallInput {
  return {
    notifiedName: "",
    method: "phone",
    notifiedAt: toLocalInputValue(),
    isReadBack: false,
  };
}

/** The values already saved, as a result form's starting text. */
export function toResultInput(
  results: { parameterCode: string; value: string }[],
): ResultInput {
  return Object.fromEntries(
    results.map((result) => [result.parameterCode, result.value]),
  );
}
