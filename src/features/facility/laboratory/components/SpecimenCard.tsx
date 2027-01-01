import { useState } from "react";
import { Printer, TestTube } from "lucide-react";
import { Alert, Button, Card, Modal, Select, TextArea } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabAction } from "../hooks/useLabAction";
import { useLabText } from "../hooks/useLabText";
import { findLabTest } from "../labCatalog";
import { REJECTION_REASONS } from "../labRules";
import type { LabOrderSummary, RejectionReason } from "../types";
import { ActionError } from "./ActionError";
import { SpecimenLabel } from "./SpecimenLabel";

/**
 * The specimen (BR-LAB-04, 05): collect it, which gives the accession number,
 * print its label, or reject it with a reason. After a rejection the order
 * waits for a new specimen, which gets a new number.
 */
export function SpecimenCard({
  order,
  canWork,
  onDone,
  onReload,
}: {
  order: LabOrderSummary;
  /** laboratory.edit: laboratory staff. */
  canWork: boolean;
  onDone: (notice: string) => void;
  onReload: () => void;
}) {
  const { t } = useTranslation();
  const { specimenText } = useLabText();
  const { run, isBusy, error, setError, isConflict } = useLabAction(onDone);
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState<RejectionReason | "">("");
  const [note, setNote] = useState("");
  const test = findLabTest(order.testCode);
  const specimen = order.specimen;

  function reject() {
    if (!reason) {
      setError(t("lab.reject.reasonRequired"));
      return;
    }
    void run(
      () =>
        laboratoryApi.rejectSpecimen(order.id, reason, note, order.updatedAt),
      t("lab.notice.rejected", { accession: specimen?.accessionNumber ?? "" }),
    );
  }

  return (
    <Card
      title={t("lab.specimen.title")}
      description={test && specimenText(test.specimen)}
    >
      <div className="space-y-4">
        {!isRejecting && (
          <ActionError
            error={error}
            isConflict={isConflict}
            onReload={onReload}
          />
        )}
        {!specimen ? (
          <div className="space-y-3">
            <p className="text-sm text-fg-muted">
              {order.rejections.length > 0
                ? t("lab.specimen.recollect")
                : t("lab.specimen.awaiting")}
            </p>
            {order.isPaymentHeld && (
              <Alert variant="warning">{t("billing.heldHintLab")}</Alert>
            )}
            {canWork && order.status === "ordered" && !order.isPaymentHeld && (
              <Button
                onClick={() =>
                  run(
                    () =>
                      laboratoryApi.collectSpecimen(order.id, order.updatedAt),
                    t("lab.notice.collected"),
                  )
                }
                isLoading={isBusy}
              >
                <TestTube className="size-4" aria-hidden="true" />
                {t("lab.specimen.collect")}
              </Button>
            )}
          </div>
        ) : (
          <>
            <SpecimenLabel
              specimen={specimen}
              testCode={order.testCode}
              patient={order.patient}
            />
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden="true" />
                {t("lab.specimen.print")}
              </Button>
              {canWork && order.status === "collected" && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setError("");
                    setIsRejecting(true);
                  }}
                >
                  {t("lab.reject.button")}
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      <Modal
        isOpen={isRejecting}
        title={t("lab.reject.title")}
        onClose={() => {
          setIsRejecting(false);
          setError("");
        }}
      >
        <div className="space-y-4">
          <p className="text-sm text-fg-muted">
            {t("lab.reject.message", {
              accession: specimen?.accessionNumber ?? "",
            })}
          </p>
          <ActionError
            error={error}
            isConflict={isConflict}
            onReload={onReload}
          />
          <Select
            id="reject-reason"
            label={t("lab.reject.reason")}
            isRequired
            placeholder={t("lab.reject.choose")}
            options={REJECTION_REASONS.map((value) => ({
              value,
              label: t(`lab.rejection.${value}`),
            }))}
            value={reason}
            onChange={(event) =>
              setReason(event.target.value as RejectionReason)
            }
          />
          <TextArea
            id="reject-note"
            label={t("lab.reject.note")}
            rows={2}
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsRejecting(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="danger" onClick={reject} isLoading={isBusy}>
              {t("lab.reject.button")}
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
