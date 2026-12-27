import { useState } from "react";
import { Save } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabAction } from "../hooks/useLabAction";
import { findLabTest } from "../labCatalog";
import { checkResults } from "../labRules";
import type { LabIssue } from "../labRules";
import type { LabOrderSummary } from "../types";
import { toResultInput } from "../utils/labForms";
import { ActionError } from "./ActionError";
import { ResultFields } from "./ResultFields";

/**
 * Entering the results of a collected specimen (BR-LAB-06). They can be
 * entered again until someone verifies them; nothing reaches the clinician
 * before that.
 */
export function EnterResultsCard({
  order,
  onDone,
  onReload,
}: {
  order: LabOrderSummary;
  onDone: (notice: string) => void;
  onReload: () => void;
}) {
  const { t } = useTranslation();
  const { run, isBusy, error, isConflict } = useLabAction(onDone);
  const [values, setValues] = useState(() => toResultInput(order.results));
  const [issues, setIssues] = useState<LabIssue[]>([]);
  const [isTried, setIsTried] = useState(false);
  const test = findLabTest(order.testCode);
  if (!test) return null;

  function change(next: typeof values) {
    setValues(next);
    // After a first try, the messages follow what is typed.
    if (isTried) setIssues(checkResults(test!, next, order.patient).issues);
  }

  function save() {
    setIsTried(true);
    const found = checkResults(test!, values, order.patient).issues;
    setIssues(found);
    if (found.length > 0) return;
    void run(
      () => laboratoryApi.enterResults(order.id, values, order.updatedAt),
      t("lab.notice.resulted"),
    );
  }

  const isReentry = order.status === "resulted";

  return (
    <Card
      title={isReentry ? t("lab.enter.titleAgain") : t("lab.enter.title")}
      description={t("lab.enter.description")}
    >
      <form
        className="space-y-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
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
          onChange={change}
        />
        <div className="flex justify-end">
          <Button type="submit" isLoading={isBusy}>
            <Save className="size-4" aria-hidden="true" />
            {isReentry ? t("lab.enter.saveAgain") : t("lab.enter.save")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
