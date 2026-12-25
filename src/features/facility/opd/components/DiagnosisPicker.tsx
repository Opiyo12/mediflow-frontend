import { useState } from "react";
import { Search, Star, X } from "lucide-react";
import { IconButton, Select, TextField } from "@/components/ui";
import { searchIcd10 } from "@/features/facility/visits";
import type { Diagnosis } from "@/features/facility/visits";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";

/**
 * The diagnoses of a consultation, coded in ICD-10 (BR-OPD-09): search by
 * code or words, add, mark exactly one as primary, and say whether each is
 * provisional or confirmed. The same code can't be added twice.
 */
export function DiagnosisPicker({
  diagnoses,
  onChange,
  error,
}: {
  diagnoses: Diagnosis[];
  onChange: (diagnoses: Diagnosis[]) => void;
  error?: string;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const chosen = new Set(diagnoses.map((item) => item.code));
  const matches = searchIcd10(search).filter(
    (entry) => !chosen.has(entry.code),
  );

  function add(code: string, description: string) {
    onChange([
      ...diagnoses,
      {
        code,
        description,
        // The first diagnosis is the primary one until the clinician says otherwise.
        isPrimary: diagnoses.length === 0,
        certainty: "provisional",
      },
    ]);
    setSearch("");
  }

  function remove(code: string) {
    const rest = diagnoses.filter((item) => item.code !== code);
    // Never leave the list without a primary when one was removed.
    if (rest.length > 0 && !rest.some((item) => item.isPrimary)) {
      rest[0] = { ...rest[0], isPrimary: true };
    }
    onChange(rest);
  }

  function makePrimary(code: string) {
    onChange(
      diagnoses.map((item) => ({ ...item, isPrimary: item.code === code })),
    );
  }

  function setCertainty(code: string, certainty: Diagnosis["certainty"]) {
    onChange(
      diagnoses.map((item) =>
        item.code === code ? { ...item, certainty } : item,
      ),
    );
  }

  return (
    <div className="space-y-3" id="consultation-diagnoses" tabIndex={-1}>
      {diagnoses.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line">
          {diagnoses.map((item) => (
            <li
              key={item.code}
              className="flex flex-wrap items-center gap-3 px-3 py-2"
              data-diagnosis={item.code}
            >
              <button
                type="button"
                onClick={() => makePrimary(item.code)}
                aria-pressed={item.isPrimary}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                  item.isPrimary
                    ? "bg-primary text-white"
                    : "bg-muted text-fg-muted hover:text-fg",
                )}
              >
                <Star className="size-3" aria-hidden="true" />
                {item.isPrimary
                  ? t("opd.diagnosis.primary")
                  : t("opd.diagnosis.makePrimary")}
              </button>
              <span className="font-mono text-sm text-fg">{item.code}</span>
              <span className="min-w-0 flex-1 text-sm text-fg">
                {item.description}
              </span>
              <Select
                id={`certainty-${item.code}`}
                label={t("opd.diagnosis.certainty")}
                hideLabel
                options={[
                  {
                    value: "provisional",
                    label: t("opd.diagnosis.provisional"),
                  },
                  { value: "confirmed", label: t("opd.diagnosis.confirmed") },
                ]}
                value={item.certainty}
                onChange={(event) =>
                  setCertainty(
                    item.code,
                    event.target.value as Diagnosis["certainty"],
                  )
                }
              />
              <IconButton
                icon={X}
                label={t("opd.diagnosis.remove", { code: item.code })}
                onClick={() => remove(item.code)}
              />
            </li>
          ))}
        </ul>
      )}

      <div className="relative">
        <TextField
          id="consultation-diagnosisSearch"
          label={t("opd.diagnosis.search")}
          hint={t("opd.diagnosis.searchHint")}
          icon={Search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          error={error}
          autoComplete="off"
        />
        {matches.length > 0 && (
          <ul className="mt-1 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
            {matches.map((entry) => (
              <li key={entry.code}>
                <button
                  type="button"
                  onClick={() => add(entry.code, entry.description)}
                  className="flex w-full items-baseline gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="w-14 shrink-0 font-mono text-fg">
                    {entry.code}
                  </span>
                  <span className="text-fg">{entry.description}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {search.trim() !== "" && matches.length === 0 && (
          <p className="mt-1 text-xs text-fg-muted">
            {t("opd.diagnosis.noMatch")}
          </p>
        )}
      </div>
    </div>
  );
}
