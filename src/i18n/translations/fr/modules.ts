import type { modulesEn } from "../en/modules";
import type { Translations } from "../types";

/* Modules: names, descriptions and Module Management: French texts. */
export const modulesFr: Translations<typeof modulesEn> = {
  // Module categories
  "moduleCategory.patient_access": "Accès des patients",
  "moduleCategory.clinical": "Soins cliniques",
  "moduleCategory.diagnostics": "Diagnostics et pharmacie",
  "moduleCategory.finance": "Facturation et finances",
  "moduleCategory.operations": "Fonctionnement",
  "module.registration.name": "Enregistrement des patients",
  "module.registration.description":
    "Dossiers patients, identifiants et historique des visites",
  "module.appointments.name": "Rendez-vous",
  "module.appointments.description": "Réservations, agendas et rappels",
  "module.queue.name": "Gestion des files d'attente",
  "module.queue.description": "Listes d'attente et tickets pour chaque guichet",
  "module.patient_engagement.name": "Relation patient",
  "module.patient_engagement.description": "Nouvelles par SMS, suivis et avis",
  "module.telemedicine.name": "Télémédecine",
  "module.telemedicine.description":
    "Consultations vidéo réservées comme des visites normales",
  "module.emergency.name": "Urgences",
  "module.emergency.description":
    "Triage, enregistrement rapide et notes de réanimation",
  "module.opd.name": "Consultations externes",
  "module.opd.description": "Consultations, diagnostics et ordonnances",
  "module.ipd.name": "Hospitalisation",
  "module.ipd.description": "Admissions, visites de service et transferts",
  "module.bed_management.name": "Gestion des lits",
  "module.bed_management.description":
    "Disponibilité des lits en temps réel dans tous les services",
  "module.nursing.name": "Soins infirmiers",
  "module.nursing.description":
    "Signes vitaux, plans de soins et tournées de médicaments",
  "module.icu.name": "Soins intensifs (USI)",
  "module.icu.description": "Fiches de soins critiques et surveillance",
  "module.ot.name": "Bloc opératoire",
  "module.ot.description": "Planning des interventions et notes de bloc",
  "module.maternity.name": "Maternité",
  "module.maternity.description":
    "Consultations prénatales, partogrammes et nouveau-nés",
  "module.discharge.name": "Sortie",
  "module.discharge.description": "Comptes rendus de sortie et formalités",
  "module.mortuary.name": "Morgue",
  "module.mortuary.description": "Registre des corps, conservation et remise",
  "module.laboratory.name": "Laboratoire",
  "module.laboratory.description":
    "Demandes d'analyses, prélèvements et résultats",
  "module.radiology.name": "Radiologie",
  "module.radiology.description": "Demandes d'imagerie et comptes rendus",
  "module.blood_bank.name": "Banque de sang",
  "module.blood_bank.description":
    "Donneurs, stock de sang et tests de compatibilité",
  "module.pharmacy.name": "Pharmacie",
  "module.pharmacy.description": "Délivrance, stock et alertes de péremption",
  "module.billing.name": "Facturation",
  "module.billing.description": "Factures, paiements et reçus",
  "module.insurance.name": "Assurance",
  "module.insurance.description":
    "Vérification des couvertures, demandes de remboursement et accords",
  "module.inventory.name": "Inventaire",
  "module.inventory.description": "Magasins, fournitures et bons de commande",
  "module.dietary_housekeeping.name": "Restauration et entretien",
  "module.dietary_housekeeping.description":
    "Régimes des patients et tâches de nettoyage des services",
  "module.hr.name": "Ressources humaines",
  "module.hr.description": "Dossiers du personnel, gardes et congés",
  "module.dashboards.name": "Tableaux de bord et rapports",
  "module.dashboards.description": "Chiffres du jour pour les responsables",
  "module.integrations.name": "Intégrations",
  "module.integrations.description":
    "Connexion des automates de laboratoire, des SMS et de la comptabilité",
  "moduleCard.core": "Essentiel",
  "moduleCard.beta": "Bêta",
  "moduleCard.ga": "Disponible",
  "moduleCard.coreLocked": "Les modules essentiels sont toujours activés",
  "moduleCard.needs": "Nécessite : {names}",
  "moduleCard.on": "Activé",
  "moduleCard.off": "Désactivé",
  "moduleCard.neededBy.one": "Nécessaire pour : {names}",
  "moduleCard.neededBy.other": "Nécessaire pour : {names}",
  "modules.title": "Gestion des modules",
  "modules.description":
    "Choisissez les modules disponibles pour les établissements sur MediFlow.",
  "modules.loading": "Chargement des modules…",
  "modules.filterLabel": "Filtrer les modules",
  "modules.filter.all": "Tous",
  "modules.filter.on": "Activés",
  "modules.filter.off": "Désactivés",
  "modules.filter.beta": "Bêta",
  "modules.search": "Rechercher un module",
  "modules.empty.title": "Aucun module correspondant",
  "modules.empty.description":
    "Essayez une autre recherche ou un autre onglet.",
  "modules.groupOn": "{on} sur {total} activés",
  "modules.usage.none": "Utilisé par aucun établissement pour l'instant",
  "modules.usage.used.one": "Utilisé par {count} établissement",
  "modules.usage.used.other": "Utilisé par {count} établissements",
  "modules.usage.wasOn.one":
    "Désactivé pour tous · {count} établissement l'utilisait",
  "modules.usage.wasOn.other":
    "Désactivé pour tous · {count} établissements l'utilisaient",
  "modules.turnOff.title": "Désactiver {name} pour tous les établissements ?",
  "modules.turnOff.message.one":
    "{count} établissement l'utilise. Son personnel perd l'accès immédiatement. Le réglage de l'établissement est conservé : le réactiver le rétablit.",
  "modules.turnOff.message.other":
    "{count} établissements l'utilisent. Leur personnel perd l'accès immédiatement. Le réglage de chaque établissement est conservé : le réactiver le rétablit.",
  "modules.turnOff.confirm": "Désactiver",
  "modules.summary.enabled": "{on} modules activés sur {total}",
  "modules.summary.hint":
    "Les établissements ne peuvent utiliser que les modules activés ici.",
  "modules.summary.everyFacility": "S'applique à tous les établissements",
  "modules.summary.core": "Essentiels",
  "modules.summary.coreValue": "{count} toujours activés",
  "modules.summary.beta": "Bêta activés",
  "modules.summary.betaValue": "{on} sur {total}",
  "modules.summary.betaHint": "Nouveaux modules à essayer en avant-première",
  "modules.summary.mostUsed": "Le plus utilisé",
  "modules.summary.noneYet": "Aucun pour l'instant",
  "modules.summary.noOptional": "Aucun module optionnel utilisé",
  "modules.summary.unused": "Pas encore utilisés",
  "modules.summary.unusedValue.one": "{count} module",
  "modules.summary.unusedValue.other": "{count} modules",
  "modules.summary.unusedHint": "Activés, mais choisis par aucun établissement",

  // Modules whose screens are not built yet
  "moduleCard.planned": "Prévu",
  "moduleCard.plannedHint":
    "Pas encore disponible pour le personnel : ses écrans restent à construire. Vous pouvez déjà l'activer pour un établissement.",
};
