import type { opdEn } from "../en/opd";
import type { Translations } from "../types";

/* Facility side: outpatient department (OPD module): French texts. */
export const opdFr: Translations<typeof opdEn> = {
  // OPD check-in, waiting list, consultation and its rules
  "opd.title": "Consultations externes",
  "opd.description":
    "Patients enregistrés aux consultations aujourd'hui : d'abord le tri, puis le soignant, les plus urgents d'abord.",
  "opd.loading": "Chargement de la liste d'attente…",
  "opd.lane.awaiting_triageHint":
    "Par ordre d'arrivée. Les signes vitaux sont pris au tri.",
  "opd.lane.waitingHint": "Les plus urgents d'abord, puis par arrivée.",
  "opd.lane.in_treatmentHint": "En consultation avec un soignant.",
  "opd.lane.closedHint": "Visites terminées.",
  "opd.clinic.general": "Consultation générale",
  "opd.clinic.paediatrics": "Pédiatrie",
  "opd.clinic.medical": "Médecine interne",
  "opd.clinic.surgical": "Chirurgie",
  "opd.clinic.dental": "Dentaire",
  "opd.clinic.eye": "Ophtalmologie",
  "opd.visitKind.new": "Nouvelle visite",
  "opd.visitKind.followUp": "Suivi",
  "opd.checkIn.button": "Enregistrer un patient",
  "opd.checkIn.title": "Enregistrer à une consultation",
  "opd.checkIn.description":
    "Trouvez d'abord le dossier du patient. Un dossier provisoire des urgences doit être complété ou fusionné avant une consultation externe.",
  "opd.checkIn.submit": "Enregistrer",
  "opd.checkIn.patient": "Patient :",
  "opd.field.clinic": "Consultation",
  "opd.field.visitKind": "Type de visite",
  "opd.field.reasonPlaceholder":
    "ex. toux depuis 2 semaines, contrôle de tension",
  "opd.payer.usual": "Payeur habituel : {payer}",
  "opd.payer.change": "Quelqu'un d'autre paie cette visite",
  "opd.payer.category": "Payeur de cette visite",
  "opd.notice.checkedIn": "{name} enregistré(e) ({visitNumber}).",
  "opd.notice.transferred":
    "{visitNumber} transférée aux urgences. La facturation est différée.",
  "opd.notice.signed":
    "Consultation signée. La visite {visitNumber} est clôturée.",
  "opd.notice.draftSaved": "Brouillon enregistré.",
  "opd.startConsultation": "Commencer la consultation",
  "opd.openConsultation": "Ouvrir la consultation",
  "opd.consult.message":
    "Commencer la consultation avec {name} ? Le patient passe « En consultation » à votre nom.",
  "opd.consult.notTriaged":
    "{name} n'a pas été trié(e) : aucun signe vital. Commencer quand même la consultation ? Ce sera enregistré.",
  "opd.transfer": "Transférer aux urgences",
  "opd.transferConfirm":
    "Transférer {name} ({visitNumber}) aux urgences ? La visite garde son numéro et son tri, et la facturation devient différée.",
  "opd.leftWithoutBeingSeen": "Parti sans être vu",
  "opd.leftConfirm":
    "Clôturer {visitNumber} : {name} est parti(e) avant d'être vu(e) ?",
  "opd.flag.emergency": "Soins d'urgence requis",
  "opd.flag.notTriaged": "Vu avant le tri",
  "opd.triage.otherDepartment":
    "Cette visite appartient maintenant à un autre service. Ouvrez-la depuis le tableau de ce service.",
  "opd.followUpOn": "{outcome}, suivi le {date}",
  "opd.followUpDate": "suivi le {date}",
  "opd.consultation.title": "Consultation",
  "opd.consultation.description": "Visite {visitNumber} · {clinic}",
  "opd.consultation.loading": "Chargement de la consultation…",
  "opd.consultation.notes": "Notes cliniques",
  "opd.consultation.notStarted": "La consultation n'a pas encore commencé.",
  "opd.consultation.none": "Cette visite s'est terminée sans consultation.",
  "opd.consultation.notTriaged":
    "Pas encore de tri : aucun signe vital pour cette visite.",
  "opd.consultation.transferred":
    "{visitNumber} a été transférée aux urgences. Ces notes sont conservées telles quelles et ne peuvent plus être modifiées ici.",
  "opd.consultation.signedBy":
    "Signé par {name} le {time}. Les notes signées ne sont jamais modifiées : ajoutez un addendum.",
  "opd.consultation.draftBy":
    "Brouillon de {name}, enregistré le {time}. Pas encore signé.",
  "opd.field.presentingComplaint": "Motif de consultation",
  "opd.field.presentingComplaintHint":
    "Avec les mots du patient, et depuis quand.",
  "opd.field.history": "Anamnèse",
  "opd.field.historyHint": "Histoire de la maladie, antécédents, traitements.",
  "opd.field.examination": "Examen clinique",
  "opd.field.examinationHint": "Résultats de l'examen général et par appareil.",
  "opd.field.diagnoses": "Diagnostics (CIM-10)",
  "opd.field.plan": "Conduite à tenir",
  "opd.field.planHint": "Traitement, examens à faire, conseils donnés.",
  "opd.field.disposition": "Orientation",
  "opd.field.followUpDate": "Date de suivi (facultative)",
  "opd.field.followUpDateHint": "À partir de demain, jusqu'à {max} jours.",
  "opd.field.dispositionNote.referred": "Référé vers (établissement, service)",
  "opd.field.dispositionNote.admitted": "Hospitalisé en (service)",
  "opd.diagnosis.hint":
    "Cherchez le code ou les mots. Marquez un diagnostic comme principal.",
  "opd.diagnosis.search": "Ajouter un diagnostic",
  "opd.diagnosis.searchHint": "ex. paludisme, J06 ou hypertension",
  "opd.diagnosis.noMatch": "Aucun code correspondant dans la liste.",
  "opd.diagnosis.primary": "Principal",
  "opd.diagnosis.makePrimary": "Rendre principal",
  "opd.diagnosis.certainty": "Certitude",
  "opd.diagnosis.provisional": "Provisoire",
  "opd.diagnosis.confirmed": "Confirmé",
  "opd.diagnosis.remove": "Retirer {code}",
  "opd.allergy.title": "Vérification des allergies",
  "opd.allergy.unknown":
    "Allergies pas encore renseignées. Demandez au patient et notez la réponse.",
  "opd.allergy.none": "Aucune allergie connue.",
  "opd.allergy.known": "Allergies : {allergies}",
  "opd.allergy.record": "Renseigner les allergies",
  "opd.allergy.update": "Mettre à jour",
  "opd.allergy.save": "Enregistrer dans le dossier du patient",
  "opd.vitals.title": "Tri et signes vitaux",
  "opd.vitals.none":
    "Non trié : aucun signe vital enregistré pour cette visite.",
  "opd.vitals.recorded": "Enregistré le {time} par {name}",
  "opd.saveDraft": "Enregistrer le brouillon",
  "opd.sign": "Signer et clôturer la visite",
  "opd.signHint":
    "La signature est définitive : on ne peut ensuite qu'ajouter aux notes.",
  "opd.addendum.title": "Addenda",
  "opd.addendum.hint":
    "Corrections et notes tardives, chacune avec l'auteur et l'heure.",
  "opd.addendum.none": "Aucun addendum.",
  "opd.addendum.new": "Nouvel addendum",
  "opd.addendum.add": "Ajouter l'addendum",
  "opd.rule.tooLong": "Restez sous {max} caractères.",
  "opd.rule.unknownCode":
    "Un code de diagnostic n'est pas dans la liste CIM-10.",
  "opd.rule.duplicateCode": "Le même diagnostic figure deux fois.",
  "opd.rule.certainty":
    "Indiquez si chaque diagnostic est provisoire ou confirmé.",
  "opd.rule.complaintRequired": "Le motif de consultation est obligatoire.",
  "opd.rule.diagnosisRequired": "Ajoutez au moins un diagnostic.",
  "opd.rule.onePrimary": "Marquez exactement un diagnostic comme principal.",
  "opd.rule.allergyStatus":
    "Renseignez les allergies du patient avant de signer.",
  "opd.rule.disposition": "Choisissez l'orientation du patient.",
  "opd.rule.followUpDate":
    "La date de suivi doit être entre demain et dans un an.",
  "opd.rule.dispositionNote": "Indiquez où va le patient.",
  "opd.rule.addendum": "Écrivez au moins {min} caractères.",
  "opd.error.temporaryRecord":
    "C'est un dossier provisoire des urgences. Complétez l'inscription ou fusionnez-le d'abord.",
  "opd.error.clinicRequired": "Choisissez la consultation.",
  "opd.error.followUpRequired":
    "Indiquez s'il s'agit d'une nouvelle visite ou d'un suivi.",
  "opd.error.payer": "Choisissez un payeur valide.",
  "opd.error.notOutpatient": "Ce n'est pas une visite de consultation externe.",
  "opd.error.noEmergencyModule":
    "Le module Urgences n'est pas activé pour votre établissement.",
  "opd.error.useConsultation":
    "Un patient externe est vu au moyen d'une consultation.",
  "opd.error.closeBySigning":
    "Une visite externe se clôture en signant sa consultation.",
  "opd.error.notStarted": "La consultation n'a pas été commencée.",
  "opd.error.signed":
    "Cette consultation est signée et ne peut plus être modifiée. Ajoutez un addendum.",
  "opd.error.notSigned":
    "Les addenda ne s'ajoutent qu'à une consultation signée.",

  // Signing with laboratory results still to come (BR-LAB-13)
  "opd.signPending.one":
    "{count} résultat de laboratoire est encore attendu. Signer quand même ? Il vous parviendra sur cette visite.",
  "opd.signPending.other":
    "{count} résultats de laboratoire sont encore attendus. Signer quand même ? Ils vous parviendront sur cette visite.",
  "opd.error.pendingResults":
    "{count} résultat(s) de laboratoire encore attendu(s). Confirmez pour signer quand même.",
};
