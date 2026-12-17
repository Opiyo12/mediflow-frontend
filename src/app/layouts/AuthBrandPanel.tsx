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

/** The main MediFlow modules, shown as cards on the login screen. */
const MODULES = [
  {
    icon: UserPlus,
    title: "Registration",
    text: "Find and register patients fast",
  },
  {
    icon: ClipboardList,
    title: "Queue & Triage",
    text: "Track every patient from arrival",
  },
  {
    icon: Stethoscope,
    title: "Consultation",
    text: "Diagnoses and e-prescriptions",
  },
  {
    icon: FlaskConical,
    title: "Laboratory",
    text: "Results sent straight to the doctor",
  },
  {
    icon: Pill,
    title: "Pharmacy",
    text: "Dispensing, stock and expiry alerts",
  },
  {
    icon: ReceiptText,
    title: "Billing",
    text: "Invoices, payments and insurance",
  },
];

/** Left side of the auth pages (large screens only): branding and module overview. */
export function AuthBrandPanel() {
  return (
    <aside className="hidden w-1/2 flex-col justify-between bg-cyan-900 p-10 text-white lg:flex xl:p-14">
      <Logo variant="light" />

      <div className="mx-auto w-full max-w-xl">
        {/* Headline + illustration */}
        <div className="flex items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl leading-tight font-semibold">
              Hospital operations, organised.
            </h2>
            <p className="mt-2 text-cyan-100">
              Every department, one connected system.
            </p>
          </div>
          <img
            src={doctorsIllustration}
            alt=""
            className="size-36 shrink-0 xl:size-44"
          />
        </div>

        {/* Module cards */}
        <ul className="mt-10 grid grid-cols-2 gap-3">
          {MODULES.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/8 p-4 backdrop-blur-sm"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-cyan-100">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-cyan-200">
        For authorised hospital staff only
      </p>
    </aside>
  );
}
