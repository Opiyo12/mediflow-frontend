/* Facility side: settings (Facility Admin): English texts. The French is in ../fr/settings.ts, under the same keys. */
export const settingsEn = {
  // Settings: facility profile and logo
  "settings.title": "Facility profile",
  "settings.description":
    "Your facility's logo and the details printed on patient cards.",
  "settings.logo.title": "Logo",
  "settings.logo.description": "Shown on patient cards, printed and digital.",
  "settings.logo.has": "Your logo is on every patient card.",
  "settings.logo.none": "No logo yet: cards show your facility's initials.",
  "settings.logo.upload": "Upload logo",
  "settings.logo.change": "Change logo",
  "settings.logo.remove": "Remove",
  "settings.logo.hint":
    "PNG, JPEG or WebP, up to 2 MB. A square image looks best.",
  "settings.logo.wrongType": "Choose a PNG, JPEG or WebP image.",
  "settings.logo.tooBig":
    "This image is bigger than 2 MB. Choose a smaller one.",
  "settings.logo.saved": "Logo saved. New and reprinted cards show it.",
  "settings.logo.removed": "Logo removed. Cards show your initials again.",
  "settings.preview.title": "Patient card preview",
  "settings.preview.description":
    "A sample patient, to see how your card looks.",
  "settings.details.title": "Facility details",
  "settings.details.description": "To change these, contact MediFlow support.",
  "settings.details.name": "Name",
  "settings.details.phone": "Phone",
  "settings.details.email": "Email",
  "settings.details.address": "Location",

  // Laboratory settings
  "settings.lab.title": "Laboratory",
  "settings.lab.description":
    "How results are verified before they reach clinicians.",
  "settings.lab.selfVerification": "Allow self-verification",
  "settings.lab.selfVerificationHint":
    "Off (recommended): a second person verifies every result. Turn on only when one person works alone in the laboratory.",
  "settings.lab.selfVerificationOn":
    "Self-verification is on. Each self-verified report is marked and recorded in the audit log.",

  // Billing settings
  "settings.billing.title": "Billing",
  "settings.billing.description":
    "When cash patients pay, the currency, and what insurers or companies cover per visit.",
  "settings.billing.rule": "When do cash patients pay?",
  "settings.billing.rule.before_service": "Before each service (recommended)",
  "settings.billing.rule.before_serviceHint":
    "The patient pays at the cashier before the consultation, before the specimen is collected and before drugs are handed out. Strongest control of money.",
  "settings.billing.rule.at_end": "At the end of the visit",
  "settings.billing.rule.at_endHint":
    "Care is never held up. Everything goes on one bill, paid before the patient leaves. Unpaid bills stay at the cashier.",
  "settings.billing.ruleNote":
    "Either way, insurance and company patients run on account, and emergency care is never held up.",
  "settings.billing.currency": "Currency",
  "settings.billing.limit": "Account limit per visit",
  "settings.billing.limitHint":
    "The most an insurer or company covers per visit; above it the patient pays. 0 = no limit.",
  "settings.billing.save": "Save billing settings",
  "settings.billing.saved": "Billing settings saved.",
};
