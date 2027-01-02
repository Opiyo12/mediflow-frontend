/* Facility side: outpatient department (OPD module): English texts. The French is in ../fr/opd.ts, under the same keys. */
export const opdEn = {
  // OPD check-in, waiting list, consultation and its rules
  "opd.title": "Outpatient department",
  "opd.description":
    "Patients checked in to the clinics today: triage first, then the clinician, most urgent first.",
  "opd.loading": "Loading the waiting list…",
  "opd.lane.awaiting_triageHint":
    "In order of arrival. Vital signs are taken at triage.",
  "opd.lane.waitingHint": "Most urgent first, then by arrival.",
  "opd.lane.in_treatmentHint": "In consultation with a clinician.",
  "opd.lane.closedHint": "Visits that have ended.",
  "opd.clinic.general": "General OPD",
  "opd.clinic.paediatrics": "Paediatrics",
  "opd.clinic.medical": "Medical clinic",
  "opd.clinic.surgical": "Surgical clinic",
  "opd.clinic.dental": "Dental clinic",
  "opd.clinic.eye": "Eye clinic",
  "opd.visitKind.new": "New visit",
  "opd.visitKind.followUp": "Follow-up",
  "opd.checkIn.button": "Check in a patient",
  "opd.checkIn.title": "Check in to a clinic",
  "opd.checkIn.description":
    "Find the patient's record first. A temporary emergency record must be completed or merged before an outpatient visit.",
  "opd.checkIn.submit": "Check in",
  "opd.checkIn.patient": "Checking in:",
  "opd.field.clinic": "Clinic",
  "opd.field.visitKind": "Type of visit",
  "opd.field.reasonPlaceholder":
    "e.g. cough for 2 weeks, blood pressure review",
  "opd.payer.usual": "Usual payer: {payer}",
  "opd.payer.change": "Someone else pays for this visit",
  "opd.payer.category": "Payer for this visit",
  "opd.notice.checkedIn": "{name} checked in ({visitNumber}).",
  "opd.notice.transferred":
    "{visitNumber} moved to the Emergency department. Billing is deferred.",
  "opd.notice.signed": "Consultation signed. Visit {visitNumber} is closed.",
  "opd.notice.draftSaved": "Draft saved.",
  "opd.startConsultation": "Start consultation",
  "opd.openConsultation": "Open consultation",
  "opd.consult.message":
    'Start the consultation with {name}? The patient moves to "In consultation" under your name.',
  "opd.consult.notTriaged":
    "{name} has not been triaged: no vital signs yet. Start the consultation anyway? This is recorded.",
  "opd.transfer": "Transfer to Emergency",
  "opd.transferConfirm":
    "Move {name} ({visitNumber}) to the Emergency department? The visit keeps its number and triage, and billing becomes deferred.",
  "opd.leftWithoutBeingSeen": "Left without being seen",
  "opd.leftConfirm": "Close {visitNumber}: {name} left before being seen?",
  "opd.flag.emergency": "Needs emergency care",
  "opd.flag.notTriaged": "Seen before triage",
  "opd.triage.otherDepartment":
    "This visit belongs to another department now. Open it from that department's board.",
  "opd.followUpOn": "{outcome}, follow-up on {date}",
  "opd.followUpDate": "follow-up on {date}",
  "opd.consultation.title": "Consultation",
  "opd.consultation.description": "Visit {visitNumber} · {clinic}",
  "opd.consultation.loading": "Loading the consultation…",
  "opd.consultation.notes": "Clinical notes",
  "opd.consultation.notStarted": "The consultation has not started yet.",
  "opd.consultation.none": "This visit ended without a consultation.",
  "opd.consultation.notTriaged":
    "No triage yet: there are no vital signs for this visit.",
  "opd.consultation.transferred":
    "{visitNumber} was transferred to the Emergency department. These notes are kept as they were and can no longer be edited here.",
  "opd.consultation.signedBy":
    "Signed by {name} on {time}. Signed notes are never changed: add an addendum instead.",
  "opd.consultation.draftBy":
    "Draft by {name}, last saved {time}. Not signed yet.",
  "opd.field.presentingComplaint": "Presenting complaint",
  "opd.field.presentingComplaintHint": "In the patient's words, with how long.",
  "opd.field.history": "History",
  "opd.field.historyHint":
    "History of the present illness, past history, medicines.",
  "opd.field.examination": "Examination",
  "opd.field.examinationHint": "General and systemic examination findings.",
  "opd.field.diagnoses": "Diagnoses (ICD-10)",
  "opd.field.plan": "Plan",
  "opd.field.planHint": "Treatment, tests to do, advice given.",
  "opd.field.disposition": "Disposition",
  "opd.field.followUpDate": "Follow-up date (optional)",
  "opd.field.followUpDateHint": "From tomorrow, up to {max} days ahead.",
  "opd.field.dispositionNote.referred": "Referred to (facility, service)",
  "opd.field.dispositionNote.admitted": "Admitted to (ward)",
  "opd.diagnosis.hint":
    "Search the code or the words. Mark one diagnosis as primary.",
  "opd.diagnosis.search": "Add a diagnosis",
  "opd.diagnosis.searchHint": "e.g. malaria, J06 or hypertension",
  "opd.diagnosis.noMatch": "No matching code in the list.",
  "opd.diagnosis.primary": "Primary",
  "opd.diagnosis.makePrimary": "Make primary",
  "opd.diagnosis.certainty": "Certainty",
  "opd.diagnosis.provisional": "Provisional",
  "opd.diagnosis.confirmed": "Confirmed",
  "opd.diagnosis.remove": "Remove {code}",
  "opd.allergy.title": "Allergy check",
  "opd.allergy.unknown":
    "Allergies not recorded yet. Ask the patient and record the answer.",
  "opd.allergy.none": "No known allergies.",
  "opd.allergy.known": "Allergies: {allergies}",
  "opd.allergy.record": "Record allergies",
  "opd.allergy.update": "Update",
  "opd.allergy.save": "Save to the patient's record",
  "opd.vitals.title": "Triage and vital signs",
  "opd.vitals.none": "Not triaged: no vital signs recorded for this visit.",
  "opd.vitals.recorded": "Recorded {time} by {name}",
  "opd.saveDraft": "Save draft",
  "opd.sign": "Sign and close visit",
  "opd.signHint": "Signing is final: the notes can then only be added to.",
  "opd.addendum.title": "Addenda",
  "opd.addendum.hint": "Corrections and late notes, each with who and when.",
  "opd.addendum.none": "No addenda.",
  "opd.addendum.new": "New addendum",
  "opd.addendum.add": "Add addendum",
  "opd.rule.tooLong": "Keep this under {max} characters.",
  "opd.rule.unknownCode": "A diagnosis code is not in the ICD-10 list.",
  "opd.rule.duplicateCode": "The same diagnosis is listed twice.",
  "opd.rule.certainty":
    "Say whether each diagnosis is provisional or confirmed.",
  "opd.rule.complaintRequired": "Presenting complaint is required.",
  "opd.rule.diagnosisRequired": "Add at least one diagnosis.",
  "opd.rule.onePrimary": "Mark exactly one diagnosis as primary.",
  "opd.rule.allergyStatus":
    "Record the patient's allergy status before signing.",
  "opd.rule.disposition": "Choose how the visit ends.",
  "opd.rule.followUpDate":
    "The follow-up date must be from tomorrow, up to one year ahead.",
  "opd.rule.dispositionNote": "Say where the patient is going.",
  "opd.rule.addendum": "Write at least {min} characters.",
  "opd.error.temporaryRecord":
    "This is a temporary emergency record. Complete the registration or merge it first.",
  "opd.error.clinicRequired": "Choose the clinic.",
  "opd.error.followUpRequired":
    "Say whether this is a new visit or a follow-up.",
  "opd.error.payer": "Choose a valid payer.",
  "opd.error.notOutpatient": "This is not an outpatient visit.",
  "opd.error.noEmergencyModule":
    "The Emergency module is not switched on for your facility.",
  "opd.error.useConsultation": "An outpatient is seen through a consultation.",
  "opd.error.closeBySigning":
    "An outpatient visit is closed by signing its consultation.",
  "opd.error.notStarted": "The consultation has not been started.",
  "opd.error.signed":
    "This consultation is signed and can no longer be changed. Add an addendum instead.",
  "opd.error.notSigned": "Addenda can only be added to a signed consultation.",

  // Signing with laboratory results still to come (BR-LAB-13)
  "opd.signPending.one":
    "{count} laboratory result is still to come. Sign anyway? It will still reach you on this visit.",
  "opd.signPending.other":
    "{count} laboratory results are still to come. Sign anyway? They will still reach you on this visit.",
  "opd.error.pendingResults":
    "{count} laboratory result(s) are still to come. Confirm to sign anyway.",
};
