import { useState } from "react";
import { Alert, Button, Card } from "@/components/ui";
import { usePlans } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import { facilitiesApi } from "../../api/facilitiesApi";
import type { ConfigurationValues, Facility } from "../../types";
import { validateConfiguration } from "../../utils/registrationForm";
import { FacilityConfigFields } from "../FacilityConfigFields";

interface ConfigurationTabProps {
  facility: Facility;
  /** Called after saving, to reload the page data. */
  onSaved: () => void;
}

/** Change the facility's modules and departments. Read-only while archived. */
export function ConfigurationTab({ facility, onSaved }: ConfigurationTabProps) {
  const { t } = useTranslation();
  const { getPlan } = usePlans();
  const [values, setValues] = useState<ConfigurationValues>({
    modules: facility.modules,
    departments: facility.departments,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{
    variant: "success" | "error";
    text: string;
  } | null>(null);

  const isArchived = facility.status === "closed";
  const errors = validateConfiguration(values, t);

  async function save() {
    setIsSaving(true);
    setMessage(null);
    try {
      await facilitiesApi.updateFacilityConfiguration(facility.id, values);
      setMessage({ variant: "success", text: t("facilities.config.saved") });
      onSaved();
    } catch (saveError) {
      setMessage({ variant: "error", text: getErrorMessage(saveError) });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card
      title={t("facilities.config.title")}
      description={t("facilities.config.description")}
    >
      {isArchived && (
        <div className="mb-6">
          <Alert variant="info">{t("facilities.config.archived")}</Alert>
        </div>
      )}

      <FacilityConfigFields
        values={values}
        errors={errors}
        onChange={(newValues) => {
          setValues(newValues);
          setMessage(null);
        }}
        plan={getPlan(facility.subscription.plan)}
        disabled={isArchived}
      />

      {message && (
        <div className="mt-6">
          <Alert variant={message.variant}>{message.text}</Alert>
        </div>
      )}

      {!isArchived && (
        <div className="mt-8 flex justify-end border-t border-line pt-5">
          <Button
            onClick={save}
            isLoading={isSaving}
            disabled={hasErrors(errors)}
          >
            {t("facilities.config.save")}
          </Button>
        </div>
      )}
    </Card>
  );
}
