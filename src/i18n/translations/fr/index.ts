import type { TranslationKey } from "../en";
import { commonFr } from "./common";
import { facilitiesFr } from "./facilities";
import { usersFr } from "./users";
import { plansFr } from "./plans";
import { auditFr } from "./audit";
import { supportFr } from "./support";
import { reportsFr } from "./reports";
import { authFr } from "./auth";
import { dashboardFr } from "./dashboard";
import { modulesFr } from "./modules";
import { rolesFr } from "./roles";
import { staffFr } from "./staff";
import { patientsFr } from "./patients";
import { settingsFr } from "./settings";
import { emergencyFr } from "./emergency";
import { opdFr } from "./opd";
import { labFr } from "./lab";
import { billingFr } from "./billing";

/* French texts: the same keys as ../en, one file per area. */
export const fr: Record<TranslationKey, string> = {
  ...commonFr,
  ...facilitiesFr,
  ...usersFr,
  ...plansFr,
  ...auditFr,
  ...supportFr,
  ...reportsFr,
  ...authFr,
  ...dashboardFr,
  ...modulesFr,
  ...rolesFr,
  ...staffFr,
  ...patientsFr,
  ...settingsFr,
  ...emergencyFr,
  ...opdFr,
  ...labFr,
  ...billingFr,
};
