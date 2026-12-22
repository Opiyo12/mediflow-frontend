import type { dashboardEn } from "../en/dashboard";
import type { Translations } from "../types";

/* Dashboards (super admin and facility): French texts. */
export const dashboardFr: Translations<typeof dashboardEn> = {
  // Greetings and dashboards
  "greeting.morning": "Bonjour, {name}",
  "greeting.afternoon": "Bon après-midi, {name}",
  "greeting.evening": "Bonsoir, {name}",
  "dashboard.pageTitle": "Tableau de bord",
  "dashboard.platformDescription":
    "Voici comment se portent les établissements sur MediFlow aujourd'hui.",
  "dashboard.loading": "Chargement de la vue d'ensemble…",
  "dashboard.recent": "Enregistrés récemment",
  "dashboard.viewAll": "Tout voir",
  "dashboard.pending.title": "En attente d'activation",
  "dashboard.pending.none": "Tout est à jour. Rien en attente.",
  "dashboard.pending.registered": "enregistré le {date}",
  "dashboard.plans.title": "Forfaits",
  "dashboard.plans.description": "Établissements non archivés",
  "dashboard.quick.title": "Actions rapides",
  "dashboard.quick.register": "Enregistrer un établissement",
  "dashboard.quick.pending": "En attente d'activation",
  "dashboard.quick.suspended": "Établissements suspendus",
  "dashboard.quick.archived": "Établissements archivés",
  "dashboard.quick.all": "Tous les établissements",
  "dashboard.facility.welcome": "Bienvenue à {name}.",
  "dashboard.facility.readyTitle": "Votre espace de travail est prêt",
  "dashboard.facility.readyDescription":
    "La gestion du personnel, l'enregistrement des patients, la pharmacie et plus encore apparaîtront dans le menu au fur et à mesure de l'ajout des modules.",
  "comingSoon.badge": "Bientôt disponible",
  "comingSoon.heading": "Ce que vous pourrez faire ici",
};
