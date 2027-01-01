import type { auditEn } from "../en/audit";
import type { Translations } from "../types";

/* Audit Logs: French texts. */
export const auditFr: Translations<typeof auditEn> = {
  // Audit log: categories and severities
  "auditCategory.facility": "Établissements",
  "auditCategory.subscription": "Abonnements",
  "auditCategory.user": "Utilisateurs",
  "auditCategory.role": "Rôles",
  "auditCategory.module": "Modules",
  "auditCategory.security": "Sécurité",
  "auditCategory.support": "Assistance",
  "auditSeverity.info": "Info",
  "auditSeverity.warning": "Avertissement",
  "auditSeverity.critical": "Critique",

  // Audit Logs page
  "audit.title": "Journaux d'audit",
  "audit.description":
    "Un registre permanent de chaque changement important sur MediFlow, et de son auteur.",
  "audit.loading": "Chargement du journal d'audit…",
  "audit.export": "Exporter en CSV",
  "audit.stats.day": "Dernières 24 heures",
  "audit.stats.dayHint": "Événements enregistrés",
  "audit.stats.warnings": "Avertissements (7 jours)",
  "audit.stats.warningsHint":
    "Suspensions, verrouillages, mots de passe réinitialisés…",
  "audit.stats.failedSignIns": "Connexions refusées (7 jours)",
  "audit.stats.failedSignInsHint":
    "Mauvais mots de passe, comptes verrouillés…",
  "audit.stats.critical": "Critiques (30 jours)",
  "audit.stats.criticalHint": "Changements irréversibles",
  "audit.filterLabel": "Filtrer par catégorie",
  "audit.filter.all": "Tous",
  "audit.facility": "Établissement",
  "audit.allFacilities": "Tous les établissements",
  "audit.platformOnly": "Plateforme uniquement",
  "audit.person": "Personne",
  "audit.everyone": "Tout le monde",
  "audit.period": "Période",
  "audit.period.day": "Dernières 24 heures",
  "audit.period.week": "7 derniers jours",
  "audit.period.month": "30 derniers jours",
  "audit.period.all": "Depuis le début",
  "audit.search": "Rechercher un événement",
  "audit.importantOnly": "Avertissements et critiques uniquement",
  "audit.col.when": "Quand",
  "audit.col.event": "Événement",
  "audit.col.category": "Catégorie",
  "audit.col.facility": "Établissement",
  "audit.col.by": "Par",
  "audit.platform": "Plateforme",
  "audit.showing": "{shown} événements affichés sur {total}",
  "audit.showMore": "Afficher plus",
  "audit.empty.title": "Aucun événement trouvé",
  "audit.empty.description":
    "Essayez un autre filtre, une autre période ou une autre recherche.",
  "audit.readOnly":
    "Les entrées sont ajoutées automatiquement et ne peuvent être ni modifiées ni supprimées. Les textes restent en anglais, tels qu'enregistrés.",
  "audit.openForFacility": "Ouvrir dans les journaux d'audit",

  // Patients category
  "auditCategory.patient": "Patients",

  // Visits category
  "auditCategory.laboratory": "Laboratoire",
  "auditCategory.visit": "Visites",

  // Billing category
  "auditCategory.billing": "Facturation",
};
