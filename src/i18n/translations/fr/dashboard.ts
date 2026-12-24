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
  "comingSoon.badge": "Bientôt disponible",
  "comingSoon.heading": "Ce que vous pourrez faire ici",

  // Facility dashboard
  "dashboard.facility.roleAt": "{role} à {facility}",
  "dashboard.facility.manageStaff": "Gérer le personnel",
  "dashboard.facility.billingProblem":
    "L'abonnement de votre établissement demande votre attention. Contactez MediFlow pour conserver votre accès.",
  "dashboard.facility.staff": "Comptes du personnel",
  "dashboard.facility.noLimit": "Aucune limite dans votre formule",
  "dashboard.facility.limitHint": "Limite de la formule {plan}",
  "dashboard.facility.modules": "Modules utilisés",
  "dashboard.facility.modulesHint": "Activés pour votre établissement",
  "dashboard.facility.plan": "Formule",
  "dashboard.facility.yourModules": "Vos modules",
  "dashboard.facility.yourModulesHint":
    "Les parties de MediFlow que votre rôle peut ouvrir ici.",
  "dashboard.facility.noModulesTitle": "Aucun module pour votre rôle",
  "dashboard.facility.noModulesDescription":
    "Demandez à l'administrateur de votre établissement quels modules vous devez utiliser.",
};
