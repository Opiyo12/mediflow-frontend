import { useState } from "react";
import { Alert, Switch } from "@/components/ui";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { facilitySettingsApi } from "../api/facilitySettingsApi";

/**
 * BR-LAB-07: whether the person who entered laboratory results may also
 * verify them. Off = a second person verifies (good practice, ISO 15189).
 */
export function LabSettings({ canEdit }: { canEdit: boolean }) {
  const { t } = useTranslation();
  const { workspace, reload } = useWorkspace();
  const isOn = workspace.facility.labAllowsSelfVerification;
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function change(checked: boolean) {
    if (isSaving) return;
    setIsSaving(true);
    setError("");
    try {
      await facilitySettingsApi.updateLabSettings(checked);
      reload();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-fg">
            {t("settings.lab.selfVerification")}
          </p>
          <p className="text-sm text-fg-muted">
            {t("settings.lab.selfVerificationHint")}
          </p>
        </div>
        <Switch
          checked={isOn}
          onChange={change}
          label={t("settings.lab.selfVerification")}
          disabled={!canEdit || isSaving}
        />
      </div>
      {isOn && (
        <Alert variant="warning">{t("settings.lab.selfVerificationOn")}</Alert>
      )}
      {error && <Alert variant="error">{error}</Alert>}
    </div>
  );
}
