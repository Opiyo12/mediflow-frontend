import { useState } from "react";
import { Download, Printer, Share2 } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import type { Patient } from "../types";
import { canShareFiles, downloadCard, shareCard } from "../utils/cardImage";

/**
 * What can be done with a patient card:
 *   - Print it: the physical card;
 *   - Download it, or Share it from a phone or tablet: the digital card the
 *     patient keeps on their phone. Share only shows where the device supports it.
 * The PatientCard must be on the same page.
 */
export function PatientCardActions({ patient }: { patient: Patient }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const [error, setError] = useState("");
  const number = patient.mrn;

  async function run(action: "download" | "share") {
    setBusy(action);
    setError("");
    try {
      if (action === "download") await downloadCard(number);
      else await shareCard(number, t("patients.card.shareTitle", { number }));
    } catch (actionError) {
      setError(getErrorMessage(actionError));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-end gap-2">
        {canShareFiles() && (
          <Button
            variant="secondary"
            onClick={() => run("share")}
            isLoading={busy === "share"}
          >
            <Share2 className="size-4" aria-hidden="true" />
            {t("patients.card.share")}
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => run("download")}
          isLoading={busy === "download"}
        >
          <Download className="size-4" aria-hidden="true" />
          {t("patients.card.download")}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer className="size-4" aria-hidden="true" />
          {t("patients.card.print")}
        </Button>
      </div>
      {error && <Alert variant="error">{error}</Alert>}
    </div>
  );
}
