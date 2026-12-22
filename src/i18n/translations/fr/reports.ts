import type { reportsEn } from "../en/reports";
import type { Translations } from "../types";

/* Analytics & Reports: French texts. */
export const reportsFr: Translations<typeof reportsEn> = {
  // Analyses et rapports
  "reports.title": "Analyses et rapports",
  "reports.description":
    "Toute la plateforme en un coup d'œil. Chiffres au {time}.",
  "reports.loading": "Chargement du rapport…",
  "reports.range": "Période",
  "reports.lastMonths": "{count} derniers mois",
  "reports.export": "Exporter en CSV",
  "reports.stats.facilities": "Établissements actifs",
  "reports.stats.facilitiesHint": "{count} enregistrés au total",
  "reports.stats.staff": "Comptes du personnel",
  "reports.stats.staffHint": "Personnes travaillant dans un établissement",
  "reports.stats.revenue": "Revenu mensuel",
  "reports.stats.revenueHint": "{amount} reçus sur les 12 derniers mois",
  "reports.stats.tickets": "Tickets ouverts",
  "reports.stats.ticketsHint": "Demandes d'assistance non résolues",
  "reports.journey.title": "Parcours des établissements",
  "reports.journey.description":
    "Le chemin de chaque établissement, et combien atteignent chaque étape.",
  "reports.journey.registered": "Enregistrés",
  "reports.journey.registeredHint": "Chaque établissement ajouté à MediFlow",
  "reports.journey.activated": "Activés",
  "reports.journey.activatedHint": "Vérifiés et activés au moins une fois",
  "reports.journey.paying": "Payants",
  "reports.journey.payingHint": "Passés de l'essai à Basic ou Premium",
  "reports.journey.payingAndActive": "Payants et actifs",
  "reports.journey.payingAndActiveHint":
    "Sur un forfait payant et en activité aujourd'hui",
  "reports.journey.stopped": "{count} arrêtés avant cette étape",
  "reports.byStatus": "Établissements par statut",
  "reports.byPlan": "Établissements par forfait (hors archivés)",
  "reports.growth.title": "Nouveaux établissements",
  "reports.growth.description": "Établissements enregistrés chaque mois.",
  "reports.growth.value": "Nouveaux établissements",
  "reports.growth.detail": "{count} enregistrés à ce jour",
  "reports.revenue.title": "Paiements reçus",
  "reports.revenue.description": "Paiements enregistrés chaque mois.",
  "reports.revenue.value": "Reçus",
  "reports.modules.title": "Utilisation des modules",
  "reports.modules.description":
    "Combien d'établissements (hors archivés) utilisent chaque module.",
  "reports.modules.value": "{count} sur {total}",
  "reports.activity.title": "Activité (30 jours)",
  "reports.activity.description": "Événements d'audit par catégorie.",
  "reports.activity.open": "Ouvrir les journaux d'audit",
  "reports.activity.none": "Rien d'enregistré ces 30 derniers jours.",
};
