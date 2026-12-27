import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Alert, Button, Card } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabAction } from "../hooks/useLabAction";
import { checkCriticalCall, hasCriticalResult } from "../labRules";
import type { LabIssue } from "../labRules";
import type { LabOrderSummary } from "../types";
import { emptyCall } from "../utils/labForms";
import { ActionError } from "./ActionError";
import { CriticalCallForm } from "./CriticalCallForm";
import { ResultTable } from "./ResultTable";

/**
 * Verifying and releasing results (BR-LAB-07, 08). A second person checks
 * them, unless the facility allows self-verification (then it is marked).
 * A critical value is released only with the call to the clinician recorded.
 */
export function VerifyCard({
  order,
  isOwnResult,
  allowsSelfVerification,
  onChangeResults,
  onDone,
  onReload,
}: {
  order: LabOrderSummary;
  /** The signed-in person entered these results. */
  isOwnResult: boolean;
  allowsSelfVerification: boolean;
  /** Opens the results form again (laboratory staff who spot a mistake). */
  onChangeResults?: () => void;
  onDone: (notice: string) => void;
  onReload: () => void;
}) {
  const { t, language } = useTranslation();
  const { run, isBusy, error, isConflict } = useLabAction(onDone);
  const [call, setCall] = useState(emptyCall);
  const [issues, setIssues] = useState<LabIssue[]>([]);
  const isCritical = hasCriticalResult(order.results);
  const isBlocked = isOwnResult && !allowsSelfVerification;

  function verify() {
    if (isCritical) {
      const found = checkCriticalCall(call, order.resultedAt!);
      setIssues(found);
      if (found.length > 0) return;
    }
    void run(
      () =>
        laboratoryApi.verifyResults(
          order.id,
          isCritical ? call : null,
          order.updatedAt,
        ),
      t("lab.notice.released"),
    );
  }

  return (
    <Card
      title={t("lab.verify.title")}
      description={t("lab.verify.enteredBy", {
        name: order.resultedBy,
        time: formatDateTimeIn(order.resultedAt!, language),
      })}
    >
      <div className="space-y-4">
        <ActionError
          error={error}
          isConflict={isConflict}
          onReload={onReload}
        />
        <ResultTable testCode={order.testCode} results={order.results} />

        {isBlocked && (
          <Alert variant="info">{t("lab.verify.needsSecondPerson")}</Alert>
        )}
        {isOwnResult && allowsSelfVerification && (
          <Alert variant="warning">{t("lab.verify.selfWarning")}</Alert>
        )}
        {isCritical && !isBlocked && (
          <CriticalCallForm
            value={call}
            issues={issues}
            onChange={(next) => {
              setCall(next);
              if (issues.length > 0) {
                setIssues(checkCriticalCall(next, order.resultedAt!));
              }
            }}
          />
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {onChangeResults && (
            <Button variant="ghost" onClick={onChangeResults}>
              {t("lab.verify.changeResults")}
            </Button>
          )}
          {!isBlocked && (
            <Button onClick={verify} isLoading={isBusy}>
              <ShieldCheck className="size-4" aria-hidden="true" />
              {t("lab.verify.button")}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
