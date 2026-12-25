/*
  A starter list of common outpatient diagnoses, coded in ICD-10 (WHO version,
  WHO wording). Codes are the same in every language; the descriptions stay in
  English, as in the WHO list.
  The full WHO ICD-10 list should be loaded from the server later; until then
  the clinician picks from these.
*/

export interface Icd10Entry {
  code: string;
  description: string;
}

export const ICD10_COMMON: Icd10Entry[] = [
  { code: "A01.0", description: "Typhoid fever" },
  {
    code: "A09",
    description: "Diarrhoea and gastroenteritis of presumed infectious origin",
  },
  {
    code: "A16.2",
    description:
      "Tuberculosis of lung, without mention of bacteriological or histological confirmation",
  },
  {
    code: "B24",
    description: "Unspecified human immunodeficiency virus [HIV] disease",
  },
  { code: "B35.4", description: "Tinea corporis" },
  { code: "B50.9", description: "Plasmodium falciparum malaria, unspecified" },
  { code: "B54", description: "Unspecified malaria" },
  { code: "B86", description: "Scabies" },
  { code: "D50.9", description: "Iron deficiency anaemia, unspecified" },
  { code: "D64.9", description: "Anaemia, unspecified" },
  {
    code: "E10.9",
    description: "Insulin-dependent diabetes mellitus without complications",
  },
  {
    code: "E11.9",
    description:
      "Non-insulin-dependent diabetes mellitus without complications",
  },
  { code: "E46", description: "Unspecified protein-energy malnutrition" },
  { code: "E86", description: "Volume depletion" },
  { code: "F32.9", description: "Depressive episode, unspecified" },
  { code: "F41.1", description: "Generalized anxiety disorder" },
  { code: "G40.9", description: "Epilepsy, unspecified" },
  { code: "G43.9", description: "Migraine, unspecified" },
  { code: "H10.9", description: "Conjunctivitis, unspecified" },
  { code: "H66.9", description: "Otitis media, unspecified" },
  { code: "I10", description: "Essential (primary) hypertension" },
  { code: "J00", description: "Acute nasopharyngitis [common cold]" },
  { code: "J02.9", description: "Acute pharyngitis, unspecified" },
  { code: "J03.9", description: "Acute tonsillitis, unspecified" },
  {
    code: "J06.9",
    description: "Acute upper respiratory infection, unspecified",
  },
  { code: "J18.9", description: "Pneumonia, unspecified" },
  { code: "J20.9", description: "Acute bronchitis, unspecified" },
  { code: "J45.9", description: "Asthma, unspecified" },
  { code: "K02.9", description: "Dental caries, unspecified" },
  { code: "K04.7", description: "Periapical abscess without sinus" },
  { code: "K29.7", description: "Gastritis, unspecified" },
  { code: "K30", description: "Dyspepsia" },
  { code: "L01.0", description: "Impetigo" },
  { code: "L30.9", description: "Dermatitis, unspecified" },
  { code: "M25.5", description: "Pain in joint" },
  { code: "M54.5", description: "Low back pain" },
  { code: "N39.0", description: "Urinary tract infection, site not specified" },
  { code: "N76.0", description: "Acute vaginitis" },
  { code: "R10.4", description: "Other and unspecified abdominal pain" },
  { code: "R50.9", description: "Fever, unspecified" },
  { code: "R51", description: "Headache" },
  {
    code: "S61.9",
    description: "Open wound of wrist and hand part, part unspecified",
  },
  {
    code: "T14.0",
    description: "Superficial injury of unspecified body region",
  },
  {
    code: "T30.0",
    description: "Burn of unspecified body region, unspecified degree",
  },
  { code: "Z00.0", description: "General medical examination" },
  {
    code: "Z30.0",
    description: "General counselling and advice on contraception",
  },
];

/** Search by code ("J06") or words ("upper resp"). */
export function searchIcd10(text: string, limit = 8): Icd10Entry[] {
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return ICD10_COMMON.filter((entry) => {
    const haystack = `${entry.code} ${entry.description}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  }).slice(0, limit);
}

export function findIcd10(code: string): Icd10Entry | undefined {
  return ICD10_COMMON.find((entry) => entry.code === code);
}
