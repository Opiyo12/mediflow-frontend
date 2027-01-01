import type { TranslationKey, TranslationValues } from "@/i18n";
import { checkPregnancy } from "./pregnancyRules";
import type { Acuity, TriageInput, Visit, VisitStatus, Vitals } from "./types";

/*
  ================================================================
  EMERGENCY & TRIAGE: BUSINESS RULES
  ================================================================
  Based on the South African Triage Scale (SATS, adult TEWS) and the
  WHO emergency signs used in WHO Basic Emergency Care / ETAT.
  The tool SUGGESTS an acuity; the triage nurse decides.
  The facility's clinical lead should review these thresholds before use.

  Emergency visits
  BR-EMG-01  Care is never delayed by registration: quick registration needs
             nothing but one click; every detail is optional.
  BR-EMG-02  A quick registration creates a TEMPORARY record: a normal MRN plus
             an alias "EMG-{YYYY}-{SEQ}" (per facility, per year, never reused).
             Sex may be "unknown" and the age unknown or estimated.
  BR-EMG-03  A patient who can be identified is found first and the visit is
             started on their existing record (no second record).
  BR-EMG-04  A patient has at most one open visit, emergency or outpatient
             (BR-VIS-01, see opdRules.ts).
  BR-EMG-05  Payment never blocks emergency care: billing is DEFERRED
             automatically, recorded in the audit log, and settled after
             stabilisation (by the Billing module).
  BR-EMG-06  The board lists patients awaiting triage by arrival, and triaged
             patients by acuity first, then arrival (BR-TRI-08).
  BR-EMG-07  Flags: awaiting triage for more than 15 minutes, or waiting longer
             than the acuity's target time. A RED patient not yet in treatment
             is always flagged.
  BR-EMG-08  Closing a visit needs an outcome. "Left without being seen" only
             before treatment starts; "referred" and "died" need a note.
             A closed visit can't be changed.
  BR-EMG-09  Treatment can start on any open visit not already in treatment.
  BR-EMG-10  Merge: a temporary record can be merged into a confirmed record of
             the same facility (registration.approve), with a reason. Its visits
             and triage move; known allergies are carried over; the temporary
             record is kept as "merged" and points to the target. Audit: MRNs only.
  BR-EMG-11  Or the temporary record is completed as a new patient through
             "Edit demographics": every registration rule (BR-REG) then applies.
  BR-EMG-12  The server checks every rule again, only for the caller's facility,
             and only when the Emergency module is on for that facility.

  Triage
  BR-TRI-01  Each triage is an assessment kept in the visit's history;
             re-triage adds a new one and the latest sets the acuity.
  BR-TRI-02  The chief complaint is required (at most 200 characters).
  BR-TRI-03  Vitals are optional (a RED patient is treated first), but must be
             possible values; blood pressure is taken as a pair, diastolic
             lower than systolic.
  BR-TRI-04  Suggested acuity = the worst of:
               TEWS (adults): 0-2 green, 3-4 yellow, 5-6 orange, 7+ red;
               any WHO emergency sign, unresponsive, or glucose < 3 -> red;
               any very urgent sign, SpO2 < 92 %, or pain 8-10 -> orange;
               pain 5-7 -> yellow.
  BR-TRI-05  GREEN or YELLOW only when the assessment is complete:
             adults -> every TEWS item; children -> breathing rate, heart
             rate, temperature and AVPU. Without them only ORANGE or RED.
  BR-TRI-06  Choosing an acuity LOWER than the suggestion needs a reason
             (audited as a warning). Choosing a higher one is always allowed.
  BR-TRI-07  Only an open visit can be triaged.
  BR-TRI-08  Priority order: RED, ORANGE, YELLOW, GREEN, then not triaged;
             the same acuity by arrival time (earliest first).
  ================================================================
*/

/** Worst first. */
export const ACUITIES: Acuity[] = ["red", "orange", "yellow", "green"];

/** Minutes within which a clinician should see the patient (SATS targets). */
export const ACUITY_TARGET_MINUTES: Record<Acuity, number> = {
  red: 0,
  orange: 10,
  yellow: 60,
  green: 240,
};

/** BR-EMG-07: triage should happen within this many minutes of arrival. */
export const TRIAGE_TARGET_MINUTES = 15;

export const CHIEF_COMPLAINT_MAX_LENGTH = 200;
export const OVERRIDE_REASON_MIN_LENGTH = 5;

/** 0 = most urgent. Not triaged comes last. */
export function acuityRank(acuity: Acuity | null): number {
  return acuity === null ? ACUITIES.length : ACUITIES.indexOf(acuity);
}

/** The more urgent of two acuities. */
function worst(a: Acuity, b: Acuity): Acuity {
  return acuityRank(a) <= acuityRank(b) ? a : b;
}

export const OPEN_STATUSES: VisitStatus[] = [
  "awaiting_triage",
  "waiting",
  "in_treatment",
];

export function isOpen(visit: Pick<Visit, "status">): boolean {
  return OPEN_STATUSES.includes(visit.status);
}

/** BR-TRI-08: compare two visits for a priority queue (Array.sort). */
export function compareByPriority(
  a: Pick<Visit, "acuity" | "arrivedAt">,
  b: Pick<Visit, "acuity" | "arrivedAt">,
): number {
  return (
    acuityRank(a.acuity) - acuityRank(b.acuity) ||
    a.arrivedAt.localeCompare(b.arrivedAt)
  );
}

/* ---------------- TEWS (adults) ---------------- */

/** The TEWS items, by the name of the vital they come from. */
export type TewsItem =
  | "mobility"
  | "respiratoryRate"
  | "heartRate"
  | "systolic"
  | "temperature"
  | "avpu";

const TEWS_ITEMS: TewsItem[] = [
  "mobility",
  "respiratoryRate",
  "heartRate",
  "systolic",
  "temperature",
  "avpu",
];

/** Children need these before they can be GREEN or YELLOW (BR-TRI-05). */
const CHILD_REQUIRED: TewsItem[] = [
  "respiratoryRate",
  "heartRate",
  "temperature",
  "avpu",
];

function scoreRespiratoryRate(rate: number): number {
  if (rate < 9) return 2;
  if (rate <= 14) return 0;
  if (rate <= 20) return 1;
  if (rate <= 29) return 2;
  return 3;
}

function scoreHeartRate(rate: number): number {
  if (rate < 41) return 2;
  if (rate <= 50) return 1;
  if (rate <= 100) return 0;
  if (rate <= 110) return 1;
  if (rate <= 129) return 2;
  return 3;
}

function scoreSystolic(pressure: number): number {
  if (pressure < 71) return 3;
  if (pressure <= 80) return 2;
  if (pressure <= 100) return 1;
  if (pressure <= 199) return 0;
  return 2;
}

function scoreTemperature(temperature: number): number {
  return temperature < 35 || temperature > 38.4 ? 2 : 0;
}

const AVPU_SCORE = { alert: 0, voice: 1, pain: 2, unresponsive: 3 };
const MOBILITY_SCORE = { walking: 0, with_help: 1, stretcher: 2 };

/** The TEWS items not measured yet. */
export function getMissingItems(
  vitals: Vitals,
  items: TewsItem[] = TEWS_ITEMS,
): TewsItem[] {
  return items.filter((item) => vitals[item] === null);
}

/** The adult TEWS, or null when an item is missing. */
export function calculateTews(
  vitals: Vitals,
  isTrauma: boolean,
): number | null {
  if (getMissingItems(vitals).length > 0) return null;
  return (
    MOBILITY_SCORE[vitals.mobility!] +
    scoreRespiratoryRate(vitals.respiratoryRate!) +
    scoreHeartRate(vitals.heartRate!) +
    scoreSystolic(vitals.systolic!) +
    scoreTemperature(vitals.temperature!) +
    AVPU_SCORE[vitals.avpu!] +
    (isTrauma ? 1 : 0)
  );
}

export function acuityFromTews(tews: number): Acuity {
  if (tews >= 7) return "red";
  if (tews >= 5) return "orange";
  if (tews >= 3) return "yellow";
  return "green";
}

/** What the tool suggests, and why (BR-TRI-04). */
export interface TriageSuggestion {
  tews: number | null;
  suggestedAcuity: Acuity;
  /** The items still needed before GREEN or YELLOW are allowed (BR-TRI-05). */
  missingItems: TewsItem[];
  /** Translation keys of the reasons, worst first, e.g. "triage.why.emergencySign". */
  reasons: TranslationKey[];
}

export function suggestAcuity(
  input: Pick<
    TriageInput,
    "ageGroup" | "isTrauma" | "emergencySigns" | "veryUrgentSigns" | "vitals"
  >,
): TriageSuggestion {
  const { vitals } = input;
  const isAdult = input.ageGroup === "adult";
  const tews = isAdult ? calculateTews(vitals, input.isTrauma) : null;
  const missingItems = getMissingItems(
    vitals,
    isAdult ? TEWS_ITEMS : CHILD_REQUIRED,
  );

  let acuity: Acuity = "green";
  const reasons: TranslationKey[] = [];
  const raise = (to: Acuity, reason: TranslationKey) => {
    acuity = worst(acuity, to);
    reasons.push(reason);
  };

  if (input.emergencySigns.length > 0) raise("red", "triage.why.emergencySign");
  if (vitals.avpu === "unresponsive") raise("red", "triage.why.unresponsive");
  if (vitals.glucose !== null && vitals.glucose < 3) {
    raise("red", "triage.why.lowGlucose");
  }
  if (tews !== null && tews >= 7) raise("red", "triage.why.tews");
  if (input.veryUrgentSigns.length > 0) {
    raise("orange", "triage.why.veryUrgentSign");
  }
  if (vitals.spo2 !== null && vitals.spo2 < 92) {
    raise("orange", "triage.why.lowOxygen");
  }
  if (vitals.painScore !== null && vitals.painScore >= 8) {
    raise("orange", "triage.why.severePain");
  }
  if (tews !== null && tews >= 5 && tews < 7)
    raise("orange", "triage.why.tews");
  if (
    vitals.painScore !== null &&
    vitals.painScore >= 5 &&
    vitals.painScore < 8
  ) {
    raise("yellow", "triage.why.moderatePain");
  }
  if (tews !== null && tews >= 3 && tews < 5)
    raise("yellow", "triage.why.tews");

  // Worst reason first.
  return { tews, suggestedAcuity: acuity, missingItems, reasons };
}

/* ---------------- Checking an assessment ---------------- */

export type TriageField =
  keyof Vitals | "chiefComplaint" | "acuity" | "overrideReason" | "pregnancy";

export interface TriageIssue {
  field: TriageField;
  message: TranslationKey;
  values?: TranslationValues;
}

/** BR-TRI-03: possible values. Anything outside is almost surely a typing mistake. */
export const VITAL_RANGES: Record<
  Exclude<keyof Vitals, "avpu" | "mobility">,
  { min: number; max: number }
> = {
  systolic: { min: 40, max: 300 },
  diastolic: { min: 20, max: 200 },
  heartRate: { min: 20, max: 250 },
  respiratoryRate: { min: 4, max: 80 },
  temperature: { min: 25, max: 45 },
  spo2: { min: 50, max: 100 },
  glucose: { min: 0.5, max: 40 },
  weight: { min: 0.3, max: 350 },
  painScore: { min: 0, max: 10 },
};

/**
 * Every rule an assessment must meet (BR-TRI-02 to 06, BR-PRG-03).
 * `needsPregnancy`: the patient is a woman aged 10-55 (BR-PRG-01).
 */
export function checkTriageInput(
  input: TriageInput,
  needsPregnancy = false,
): TriageIssue[] {
  const issues: TriageIssue[] = [];
  const { vitals } = input;

  // BR-PRG-03: GREEN or YELLOW needs it; ORANGE and RED may skip it.
  const pregnancyIssue = checkPregnancy(
    input.pregnancy,
    needsPregnancy && (input.acuity === "green" || input.acuity === "yellow"),
  );
  if (pregnancyIssue) {
    issues.push({ field: "pregnancy", message: pregnancyIssue });
  }

  // BR-TRI-02
  const complaint = input.chiefComplaint.trim();
  if (complaint === "") {
    issues.push({
      field: "chiefComplaint",
      message: "triage.rule.complaintRequired",
    });
  } else if (complaint.length > CHIEF_COMPLAINT_MAX_LENGTH) {
    issues.push({
      field: "chiefComplaint",
      message: "triage.rule.tooLong",
      values: { max: CHIEF_COMPLAINT_MAX_LENGTH },
    });
  }

  // BR-TRI-03
  for (const [field, range] of Object.entries(VITAL_RANGES) as [
    keyof typeof VITAL_RANGES,
    { min: number; max: number },
  ][]) {
    const value = vitals[field];
    if (value === null) continue;
    if (!Number.isFinite(value) || value < range.min || value > range.max) {
      issues.push({
        field,
        message: "triage.rule.outOfRange",
        values: { min: range.min, max: range.max },
      });
    }
  }
  if (vitals.painScore !== null && !Number.isInteger(vitals.painScore)) {
    issues.push({ field: "painScore", message: "triage.rule.wholeNumber" });
  }
  if ((vitals.systolic === null) !== (vitals.diastolic === null)) {
    issues.push({
      field: vitals.systolic === null ? "systolic" : "diastolic",
      message: "triage.rule.bloodPressurePair",
    });
  } else if (
    vitals.systolic !== null &&
    vitals.diastolic !== null &&
    vitals.diastolic >= vitals.systolic
  ) {
    issues.push({ field: "diastolic", message: "triage.rule.diastolicHigher" });
  }

  // BR-TRI-05 and 06
  if (!ACUITIES.includes(input.acuity)) {
    issues.push({ field: "acuity", message: "triage.rule.acuityRequired" });
    return issues;
  }
  const suggestion = suggestAcuity(input);
  const isLowAcuity = input.acuity === "green" || input.acuity === "yellow";
  if (isLowAcuity && suggestion.missingItems.length > 0) {
    issues.push({ field: "acuity", message: "triage.rule.incomplete" });
  }
  const isBelowSuggestion =
    acuityRank(input.acuity) > acuityRank(suggestion.suggestedAcuity);
  if (
    isBelowSuggestion &&
    input.overrideReason.trim().length < OVERRIDE_REASON_MIN_LENGTH
  ) {
    issues.push({
      field: "overrideReason",
      message: "triage.rule.overrideReason",
    });
  }
  return issues;
}

/** The message of a broken rule, in the chosen language. */
export function getTriageIssueText(
  issue: TriageIssue,
  translate: (key: TranslationKey, values?: TranslationValues) => string,
): string {
  return translate(issue.message, issue.values);
}

/** Whole minutes from `from` to now. */
export function minutesSince(from: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(from).getTime()) / 60_000));
}

/** BR-EMG-07: is this visit past its target time? */
export function isOverdue(
  visit: Pick<Visit, "status" | "acuity" | "arrivedAt">,
  now = Date.now(),
): boolean {
  const waited = minutesSince(visit.arrivedAt, now);
  if (visit.status === "awaiting_triage") return waited > TRIAGE_TARGET_MINUTES;
  // RED is "see immediately": a RED patient still waiting is already late.
  if (visit.status === "waiting" && visit.acuity === "red") return true;
  if (visit.status === "waiting" && visit.acuity) {
    return waited > ACUITY_TARGET_MINUTES[visit.acuity];
  }
  return false;
}
