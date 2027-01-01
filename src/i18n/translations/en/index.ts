/*
  English texts, one file per area of the app.
  To add a text: add it to the area's file here AND to the same file in ../fr/.
  Keys are grouped by where they appear: "nav." = sidebar menu, "audit." = Audit Logs, ...
*/
import { commonEn } from "./common";
import { facilitiesEn } from "./facilities";
import { usersEn } from "./users";
import { plansEn } from "./plans";
import { auditEn } from "./audit";
import { supportEn } from "./support";
import { reportsEn } from "./reports";
import { authEn } from "./auth";
import { dashboardEn } from "./dashboard";
import { modulesEn } from "./modules";
import { rolesEn } from "./roles";
import { staffEn } from "./staff";
import { patientsEn } from "./patients";
import { settingsEn } from "./settings";
import { emergencyEn } from "./emergency";
import { opdEn } from "./opd";
import { labEn } from "./lab";
import { billingEn } from "./billing";

export const en = {
  ...commonEn,
  ...facilitiesEn,
  ...usersEn,
  ...plansEn,
  ...auditEn,
  ...supportEn,
  ...reportsEn,
  ...authEn,
  ...dashboardEn,
  ...modulesEn,
  ...rolesEn,
  ...staffEn,
  ...patientsEn,
  ...settingsEn,
  ...emergencyEn,
  ...opdEn,
  ...labEn,
  ...billingEn,
};

/** The name of one text, e.g. "nav.dashboard". */
export type TranslationKey = keyof typeof en;
