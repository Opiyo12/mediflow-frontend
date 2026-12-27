import { useState } from "react";
import { PencilLine } from "lucide-react";
import { Alert, Badge, Button, Card, TextArea } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabAction } from "../hooks/useLabAction";
import { findLabTest } from "../labCatalog";
import {
  checkCriticalCall,
  checkResults,
  CORRECTION_REASON_MIN_LENGTH,
  hasCriticalResult,
} from "../labRules";
import type { LabIssue } from "../labRules";
import type { LabOrderSummary } from "../types";
import { emptyCall, toResultInput } from "../utils/labForms";
import { ActionError } from "./ActionError";
import { CriticalCallForm } from "./CriticalCallForm";
import { ResultFields } from "./ResultFields";
import { ResultTable } from "./ResultTable";

const CALL_FIELDS = new Set([
  "notifiedName",
  "method",
  "notifiedAt",
  "isReadBack",
]);

/**
 * Released results. A wrong released result is corrected, never overwritten
 * (BR-LAB-10): the reason is required, the old values stay in the history,
 * the clinician must look again, and a critical value needs a new call.
 */
export function ReleasedResultsCard({
  order,
  canCorrect,
  onDone,
  onReload,
}: {
  order: LabOrderSummary;
  /** laboratory.approve */
  canCorrect: boolean;
  onDone: (notice: string) => void;
  onReload: () => void;
}) {
  const { t, language } = useTranslation();
  const { run, isBusy, error, isConflict } = useLabAction(onDone);
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [values, setValues] = useState(() => toResultInput(order.results));
  const [reason, setReason] = useState("");
  const [call, setCall] = useState(emptyCall);
  const [issues, setIssues] = useState<LabIssue[]>([]);
  const test = findLabTest(order.testCode);

  // The call form shows as soon as a corrected value is critical.
  const preview = test ? checkResults(test, values, order.patient) : null;
  const isNewCritical = preview ? hasCriticalResult(preview.results) : false;

  function save() {
    if (!test) return;
    const found: LabIssue[] = [
      ...checkResults(test, values, order.patient).issues,
    ];
    if (reason.trim().length < CORRECTION_REASON_MIN_LENGTH) {
      found.push({
        field: "reason",
        message: "lab.rule.reason",
        values: { min: CORRECTION_REASON_MIN_LENGTH },
      });
    }
    if (isNewCritical) {
      found.push(...checkCriticalCall(call, order.resultedAt!));
    }
    setIssues(found);
    if (found.length > 0) return;
    void run(
      () =>
        laboratoryApi.correctResults(
          order.id,
          values,
          reason,
          isNewCritical ? call : null,
          order.updatedAt,
        ),
      t("lab.notice.corrected"),
    );
  }

  const reasonIssue = issues.find((issue) => issue.field === "reason");

  return (
    <Card
      title={t("lab.released.title")}
      description={t("lab.verifiedBy", {
        name: order.verifiedBy,
        time: formatDateTimeIn(order.verifiedAt!, language),
      })}
      actions={
        canCorrect &&
        !isCorrecting && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setIsCorrecting(true)}
          >
            <PencilLine className="size-4" aria-hidden="true" />
            {t("lab.correct.button")}
          </Button>
        )
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {order.isSelfVerified && (
            <Badge tone="warning">{t("lab.released.selfVerified")}</Badge>
          )}
          <Badge tone={order.acknowledgedAt ? "success" : "neutral"}>
            {order.acknowledgedAt
              ? t("lab.seenBy", { name: order.acknowledgedBy })
              : t("lab.released.notSeen")}
          </Badge>
        </div>
        <ResultTable testCode={order.testCode} results={order.results} />

        {isCorrecting && test && (
          <form
            className="space-y-4 border-t border-line pt-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <Alert variant="warning">{t("lab.correct.hint")}</Alert>
            <ActionError
              error={error}
              isConflict={isConflict}
              onReload={onReload}
            />
            <ResultFields
              test={test}
              patient={order.patient}
              values={values}
              issues={issues}
              onChange={setValues}
            />
            <TextArea
              id="correction-reason"
              label={t("lab.correct.reason")}
              hint={t("lab.correct.reasonHint")}
              isRequired
              rows={2}
              maxLength={300}
              value={reason}
              error={reasonIssue && t(reasonIssue.message, reasonIssue.values)}
              onChange={(event) => setReason(event.target.value)}
            />
            {isNewCritical && (
              <CriticalCallForm
                value={call}
                issues={issues}
                onChange={(next) => {
                  setCall(next);
                  // After a first try, the call's messages follow what is typed.
                  if (issues.length > 0) {
                    setIssues([
                      ...issues.filter(
                        (issue) => !CALL_FIELDS.has(issue.field),
                      ),
                      ...checkCriticalCall(next, order.resultedAt!),
                    ]);
                  }
                }}
              />
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setIsCorrecting(false);
                  setIssues([]);
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" isLoading={isBusy}>
                {t("lab.correct.save")}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Card>
  );
}
