import { Check, ChevronDown } from "lucide-react";
import { Dropdown, DropdownItem } from "@/components/ui";
import { LANGUAGES, useTranslation } from "@/i18n";

/** The language dropdown in the top bar: "English" or "Français". */
export function LanguageMenu() {
  const { language, setLanguage, t } = useTranslation();
  const current = LANGUAGES.find((item) => item.code === language);

  return (
    <Dropdown
      label={t("language.label")}
      triggerClassName="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-fg-muted transition hover:bg-muted hover:text-fg"
      trigger={
        <>
          <span>{current?.name}</span>
          <ChevronDown className="size-3.5 text-fg-subtle" aria-hidden="true" />
        </>
      }
    >
      <p className="px-3 pt-1.5 pb-1 text-xs font-medium text-fg-subtle">
        {t("language.label")}
      </p>
      {LANGUAGES.map((item) => {
        const isChosen = item.code === language;
        return (
          <DropdownItem
            key={item.code}
            lang={item.code}
            aria-current={isChosen ? "true" : undefined}
            onClick={() => setLanguage(item.code)}
            className={isChosen ? "font-medium text-primary" : undefined}
          >
            <span className="flex-1">{item.name}</span>
            {isChosen && <Check className="size-4" aria-hidden="true" />}
          </DropdownItem>
        );
      })}
    </Dropdown>
  );
}
