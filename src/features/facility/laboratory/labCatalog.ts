import type { ChoiceParameter, LabTest, NumericParameter } from "./types";

type ChoiceKind = Omit<ChoiceParameter, "code">;

/*
  The starter test catalogue: common tests of a district hospital laboratory.
  Names are translated (t(`lab.test.${code}`)); units are international.

  The normal ranges and critical limits are typical adult and child values
  from common laboratory references. Each facility's laboratory lead must
  check them against their own analysers before use; a screen to edit the
  catalogue comes later. The Widal test is left out on purpose: it is
  unreliable for typhoid and guidelines advise against it.
*/

const POSITIVE_NEGATIVE: ChoiceKind = {
  kind: "choice",
  choices: ["negative", "positive"],
  abnormal: ["positive"],
};

const REACTIVE: ChoiceKind = {
  kind: "choice",
  choices: ["nonReactive", "reactive"],
  abnormal: ["reactive"],
};

/** Dipstick grades, from none to most. */
const DIPSTICK: ChoiceKind = {
  kind: "choice",
  choices: ["negative", "trace", "plus1", "plus2", "plus3"],
  abnormal: ["plus1", "plus2", "plus3"],
};

const HAEMOGLOBIN: NumericParameter = {
  kind: "numeric",
  code: "HB",
  unit: "g/dL",
  decimals: 1,
  ranges: [
    { sex: "male", minAgeYears: 18, low: 13, high: 17 },
    { sex: "female", minAgeYears: 18, low: 12, high: 15.5 },
    { minAgeYears: 12, maxAgeYears: 18, low: 11.5, high: 15.5 },
    { maxAgeYears: 12, low: 11, high: 14.5 },
  ],
  criticalLow: 7,
  criticalHigh: 20,
  possibleMin: 1,
  possibleMax: 25,
};

export const LAB_CATALOG: LabTest[] = [
  {
    code: "MRDT",
    specimen: "capillaryBlood",
    parameters: [{ ...POSITIVE_NEGATIVE, code: "MALARIA_RDT" }],
  },
  {
    code: "BS",
    specimen: "edtaBlood",
    parameters: [
      {
        kind: "choice",
        code: "MALARIA_SMEAR",
        choices: ["noParasitesSeen", "parasitesSeen"],
        abnormal: ["parasitesSeen"],
      },
      { kind: "text", code: "SMEAR_NOTE", isOptional: true },
    ],
  },
  {
    code: "FBC",
    specimen: "edtaBlood",
    parameters: [
      HAEMOGLOBIN,
      {
        kind: "numeric",
        code: "WBC",
        unit: "×10⁹/L",
        decimals: 1,
        ranges: [
          { minAgeYears: 12, low: 4, high: 11 },
          { maxAgeYears: 12, low: 5, high: 15 },
        ],
        criticalLow: 1,
        criticalHigh: 30,
        possibleMin: 0,
        possibleMax: 300,
      },
      {
        kind: "numeric",
        code: "PLT",
        unit: "×10⁹/L",
        decimals: 0,
        ranges: [{ low: 150, high: 400 }],
        criticalLow: 20,
        criticalHigh: 1000,
        possibleMin: 0,
        possibleMax: 2000,
      },
    ],
  },
  { code: "HB", specimen: "edtaBlood", parameters: [HAEMOGLOBIN] },
  {
    code: "RBG",
    specimen: "capillaryBlood",
    parameters: [
      {
        kind: "numeric",
        code: "GLUCOSE",
        unit: "mmol/L",
        decimals: 1,
        ranges: [{ low: 3.9, high: 7.8 }],
        criticalLow: 2.5,
        criticalHigh: 25,
        possibleMin: 0.5,
        possibleMax: 60,
      },
    ],
  },
  {
    code: "URINALYSIS",
    specimen: "urine",
    parameters: [
      { ...DIPSTICK, code: "U_PROTEIN" },
      { ...DIPSTICK, code: "U_GLUCOSE" },
      { ...DIPSTICK, code: "U_BLOOD" },
      { ...DIPSTICK, code: "U_LEUCOCYTES" },
      { ...POSITIVE_NEGATIVE, code: "U_NITRITE" },
    ],
  },
  {
    code: "HIV",
    specimen: "capillaryBlood",
    parameters: [{ ...REACTIVE, code: "HIV_RAPID" }],
  },
  {
    code: "HCG",
    specimen: "urine",
    onlyForSex: "female",
    // A positive pregnancy test is a finding, not an abnormal value.
    parameters: [
      {
        kind: "choice",
        code: "URINE_HCG",
        choices: ["negative", "positive"],
        abnormal: [],
      },
    ],
  },
  {
    code: "CREA",
    specimen: "serum",
    parameters: [
      {
        kind: "numeric",
        code: "CREATININE",
        unit: "µmol/L",
        decimals: 0,
        ranges: [
          { sex: "male", minAgeYears: 18, low: 62, high: 106 },
          { sex: "female", minAgeYears: 18, low: 44, high: 80 },
          { maxAgeYears: 18, low: 20, high: 80 },
        ],
        criticalHigh: 500,
        possibleMin: 5,
        possibleMax: 3000,
      },
    ],
  },
  {
    code: "ALT",
    specimen: "serum",
    parameters: [
      {
        kind: "numeric",
        code: "ALT",
        unit: "U/L",
        decimals: 0,
        ranges: [
          { sex: "male", low: 0, high: 41 },
          { sex: "female", low: 0, high: 33 },
        ],
        possibleMin: 0,
        possibleMax: 10000,
      },
    ],
  },
  {
    code: "NA",
    specimen: "serum",
    parameters: [
      {
        kind: "numeric",
        code: "SODIUM",
        unit: "mmol/L",
        decimals: 0,
        ranges: [{ low: 135, high: 145 }],
        criticalLow: 120,
        criticalHigh: 160,
        possibleMin: 80,
        possibleMax: 200,
      },
    ],
  },
  {
    code: "K",
    specimen: "serum",
    parameters: [
      {
        kind: "numeric",
        code: "POTASSIUM",
        unit: "mmol/L",
        decimals: 1,
        ranges: [{ low: 3.5, high: 5.1 }],
        criticalLow: 2.5,
        criticalHigh: 6.5,
        possibleMin: 1,
        possibleMax: 12,
      },
    ],
  },
  {
    code: "HBSAG",
    specimen: "serum",
    parameters: [{ ...POSITIVE_NEGATIVE, code: "HBSAG" }],
  },
  {
    code: "RPR",
    specimen: "serum",
    parameters: [{ ...REACTIVE, code: "SYPHILIS" }],
  },
  {
    code: "SICKLING",
    specimen: "edtaBlood",
    parameters: [{ ...POSITIVE_NEGATIVE, code: "SICKLING" }],
  },
  {
    code: "STOOL",
    specimen: "stool",
    parameters: [
      {
        kind: "choice",
        code: "STOOL_MICRO",
        choices: ["noOvaOrParasitesSeen", "ovaOrParasitesSeen"],
        abnormal: ["ovaOrParasitesSeen"],
      },
      { kind: "text", code: "STOOL_NOTE", isOptional: true },
    ],
  },
];

export function findLabTest(code: string): LabTest | undefined {
  return LAB_CATALOG.find((test) => test.code === code);
}
