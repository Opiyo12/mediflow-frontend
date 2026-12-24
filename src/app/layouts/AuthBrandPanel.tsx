import {
  ClipboardList,
  FlaskConical,
  Pill,
  ReceiptText,
  Stethoscope,
  UserPlus,
} from "lucide-react";
import doctorsIllustration from "@/assets/images/doctors-illustration.svg";
import { Logo } from "@/components/brand/Logo";
import { useTranslation } from "@/i18n";

/** The main MediFlow modules, shown as cards on the login screen (texts in translations/en/auth.ts). */
const MODULES = [
  { icon: UserPlus, key: "registration" },
  { icon: ClipboardList, key: "queue" },
  { icon: Stethoscope, key: "consultation" },
  { icon: FlaskConical, key: "laboratory" },
  { icon: Pill, key: "pharmacy" },
  { icon: ReceiptText, key: "billing" },
] as const;

/** Left side of the auth pages (large screens only): branding and module overview. */
export function AuthBrandPanel() {
  const { t } = useTranslation();

  return (
    <aside className="hidden w-1/2 flex-col justify-between bg-linear-to-br from-brand-deep via-brand to-brand-bright p-10 text-white lg:flex xl:p-14">
      <Logo variant="light" />

      <div className="mx-auto w-full max-w-xl">
        {/* Headline + illustration */}
        <div className="flex items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl leading-tight font-semibold">
              {t("brand.headline")}
            </h2>
            <p className="mt-2 text-white/85">{t("brand.subline")}</p>
          </div>
          <img
            src={doctorsIllustration}
            alt=""
            className="size-36 shrink-0 xl:size-44"
          />
        </div>

        {/* Module cards */}
        <ul className="mt-10 grid grid-cols-2 gap-3">
          {MODULES.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/8 p-4 backdrop-blur-sm"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{t(`brand.${key}`)}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-white/85">
                  {t(`brand.${key}Text`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-white/75">{t("brand.footer")}</p>
    </aside>
  );
}
