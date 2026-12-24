import type {
  AllergyStatus,
  IdType,
  MaritalStatus,
  PayerCategory,
  Relationship,
  Sex,
  Title,
} from "./types";

/*
  The choices on the patient form. Their names are translated:
  t(`patients.sex.${sex}`), t(`patients.title.${title}`), ...
*/
export const TITLES: Title[] = ["mr", "mrs", "ms", "miss", "dr", "master"];

/** The choices at full registration. "unknown" is only for temporary emergency records. */
export const SEXES: Exclude<Sex, "unknown">[] = ["female", "male"];

export const MARITAL_STATUSES: MaritalStatus[] = [
  "single",
  "married",
  "divorced",
  "widowed",
  "separated",
];

export const ID_TYPES: IdType[] = [
  "nationalId",
  "passport",
  "birthCertificate",
  "refugeeId",
  "other",
];

export const PAYER_CATEGORIES: PayerCategory[] = [
  "cash",
  "insurance",
  "corporate",
];

export const ALLERGY_STATUSES: AllergyStatus[] = ["unknown", "none", "known"];

export const RELATIONSHIPS: Relationship[] = [
  "parent",
  "guardian",
  "spouse",
  "child",
  "sibling",
  "relative",
  "friend",
  "other",
];

/** How many patients one page of the list shows. */
export const PATIENTS_PAGE_SIZE = 10;
