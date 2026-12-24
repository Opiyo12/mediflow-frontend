import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { ImageUp, Trash2 } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { FacilityLogo, useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { facilitySettingsApi } from "../api/facilitySettingsApi";
import { checkLogoFile, prepareLogo } from "../utils/prepareLogo";

/**
 * The facility's logo, with "Upload logo" and "Remove".
 * It is saved straight away and appears on patient cards from then on.
 */
export function LogoUploader({ canEdit }: { canEdit: boolean }) {
  const { t } = useTranslation();
  const { workspace, reload } = useWorkspace();
  const { facility } = workspace;
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function save(logoUrl: string, doneMessage: string) {
    setIsSaving(true);
    setError("");
    setSaved("");
    try {
      await facilitySettingsApi.updateLogo(logoUrl);
      reload(); // the new logo shows everywhere the workspace is used
      setSaved(doneMessage);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  async function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so picking the same file again still works
    if (!file) return;

    const problem = checkLogoFile(file);
    if (problem) {
      setSaved("");
      setError(t(problem));
      return;
    }
    try {
      await save(await prepareLogo(file), t("settings.logo.saved"));
    } catch (readError) {
      setError(getErrorMessage(readError));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-5">
        <FacilityLogo
          name={facility.name}
          logoUrl={facility.logoUrl}
          size="lg"
          className="ring-1 ring-line"
        />
        <div className="space-y-2">
          <p className="text-sm text-fg-muted">
            {facility.logoUrl
              ? t("settings.logo.has")
              : t("settings.logo.none")}
          </p>
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={pickFile}
                className="sr-only"
                id="logo-file"
                aria-label={t("settings.logo.upload")}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInput.current?.click()}
                isLoading={isSaving}
              >
                <ImageUp className="size-3.5" aria-hidden="true" />
                {facility.logoUrl
                  ? t("settings.logo.change")
                  : t("settings.logo.upload")}
              </Button>
              {facility.logoUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => save("", t("settings.logo.removed"))}
                  disabled={isSaving}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  {t("settings.logo.remove")}
                </Button>
              )}
            </div>
          )}
          <p className="text-xs text-fg-subtle">{t("settings.logo.hint")}</p>
        </div>
      </div>
      {error && <Alert variant="error">{error}</Alert>}
      {saved && <Alert variant="success">{saved}</Alert>}
    </div>
  );
}
