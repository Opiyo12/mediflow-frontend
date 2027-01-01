import { Checkbox } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { INFECTION_SIGNS } from "../infectionRules";
import type { InfectionSign } from "../types";

/**
 * The door screening (BR-INF-01): a few yes/no questions reception asks
 * every patient. Any tick puts an infection alert on the visit.
 */
export function InfectionScreening({
  id,
  signs,
  onChange,
}: {
  id: string;
  signs: InfectionSign[];
  onChange: (signs: InfectionSign[]) => void;
}) {
  const { t } = useTranslation();

  function toggle(sign: InfectionSign) {
    onChange(
      signs.includes(sign)
        ? signs.filter((item) => item !== sign)
        : [...signs, sign],
    );
  }

  return (
    <fieldset className="space-y-3 rounded-lg border border-line p-4">
      <legend className="px-1 text-sm font-medium text-fg">
        {t("infection.screening.title")}
      </legend>
      <p className="text-xs text-fg-muted">{t("infection.screening.hint")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {INFECTION_SIGNS.map((sign) => (
          <Checkbox
            key={sign}
            id={`${id}-${sign}`}
            label={t(`infection.sign.${sign}`)}
            checked={signs.includes(sign)}
            onChange={() => toggle(sign)}
          />
        ))}
      </div>
      {signs.length > 0 && (
        <p className="rounded-md bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
          {t("infection.screening.action")}
        </p>
      )}
    </fieldset>
  );
}
