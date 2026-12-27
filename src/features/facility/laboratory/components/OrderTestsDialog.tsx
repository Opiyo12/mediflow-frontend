import { useState } from "react";
import type { FormEvent } from "react";
import { Search } from "lucide-react";
import {
  Alert,
  Button,
  Checkbox,
  Modal,
  RadioButtons,
  TextField,
} from "@/components/ui";
import type { Patient } from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabText } from "../hooks/useLabText";
import { LAB_CATALOG } from "../labCatalog";
import {
  canOrderFor,
  CLINICAL_NOTE_MAX_LENGTH,
  LAB_PRIORITIES,
} from "../labRules";
import type { LabPriority } from "../types";

/**
 * Orders laboratory tests for a visit (BR-LAB-01 to 03): tick the tests,
 * choose how urgent, and say why. A test already pending on this visit, or
 * for the other sex, can't be ticked.
 */
export function OrderTestsDialog({
  isOpen,
  visitId,
  patient,
  pendingCodes,
  onClose,
  onOrdered,
}: {
  isOpen: boolean;
  visitId: string;
  patient: Patient;
  /** Tests already waiting on this visit. */
  pendingCodes: string[];
  onClose: () => void;
  onOrdered: () => void;
}) {
  const { t, plural } = useTranslation();
  const { testName, specimenText } = useLabText();
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [priority, setPriority] = useState<LabPriority>("routine");
  const [clinicalNote, setClinicalNote] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const words = search.trim().toLowerCase();
  const tests = LAB_CATALOG.filter(
    (test) =>
      words === "" ||
      `${test.code} ${testName(test.code)}`.toLowerCase().includes(words),
  );

  function reset() {
    setSearch("");
    setChosen([]);
    setPriority("routine");
    setClinicalNote("");
    setError("");
  }

  function close() {
    if (isSaving) return;
    reset();
    onClose();
  }

  function toggle(code: string) {
    setChosen((current) =>
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code],
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    if (chosen.length === 0) {
      setError(t("lab.error.noTests"));
      return;
    }
    setIsSaving(true);
    setError("");
    try {
      await laboratoryApi.orderTests(visitId, {
        testCodes: chosen,
        priority,
        clinicalNote,
      });
      reset();
      onOrdered();
    } catch (orderError) {
      setError(getErrorMessage(orderError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={t("lab.order.title")}
      onClose={close}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField
          id="order-search"
          label={t("lab.order.search")}
          icon={Search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          autoComplete="off"
        />
        <div className="grid max-h-72 gap-2 overflow-y-auto rounded-lg border border-line p-3 sm:grid-cols-2">
          {tests.map((test) => {
            const isPending = pendingCodes.includes(test.code);
            const isWrongSex = !canOrderFor(test, patient);
            return (
              <div key={test.code} data-test={test.code}>
                <Checkbox
                  id={`order-test-${test.code}`}
                  label={testName(test.code)}
                  checked={chosen.includes(test.code)}
                  disabled={isPending || isWrongSex}
                  onChange={() => toggle(test.code)}
                />
                <p className="ml-7 text-xs text-fg-muted">
                  {isPending
                    ? t("lab.order.alreadyPending")
                    : isWrongSex
                      ? t("lab.order.wrongSex")
                      : specimenText(test.specimen)}
                </p>
              </div>
            );
          })}
          {tests.length === 0 && (
            <p className="text-sm text-fg-muted">{t("lab.order.noMatch")}</p>
          )}
        </div>
        <RadioButtons
          id="order-priority"
          label={t("lab.field.priority")}
          hint={t("lab.field.priorityHint")}
          options={LAB_PRIORITIES.map((item) => ({
            value: item,
            label: t(`lab.priority.${item}`),
          }))}
          value={priority}
          onChange={setPriority}
        />
        <TextField
          id="order-note"
          label={t("lab.field.clinicalNote")}
          placeholder={t("lab.field.clinicalNotePlaceholder")}
          maxLength={CLINICAL_NOTE_MAX_LENGTH}
          value={clinicalNote}
          onChange={(event) => setClinicalNote(event.target.value)}
          autoComplete="off"
        />
        {error && <Alert variant="error">{error}</Alert>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {chosen.length > 0
              ? t(`lab.order.submitCount.${plural(chosen.length)}`, {
                  count: chosen.length,
                })
              : t("lab.order.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
