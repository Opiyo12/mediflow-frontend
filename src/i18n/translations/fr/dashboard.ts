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
  // Accueil aujourd'hui (réception)
  "frontDesk.title": "Accueil aujourd'hui",
  "frontDesk.description":
    "Chiffres en direct pour la réception, mis à jour chaque minute.",
  "frontDesk.registered": "Patients enregistrés",
  "frontDesk.registeredHint": "Dossiers temporaires à compléter : {count}",
  "frontDesk.registeredHintNone": "Tous les dossiers sont complets",
  "frontDesk.newToday": "Nouveaux enregistrements du jour",
  "frontDesk.newTodayHint": "Depuis minuit",
  "frontDesk.opdToday": "Visites en consultation externe du jour",
  "frontDesk.opdTodayHint": "Visites aux urgences du jour : {count}",
  "frontDesk.emergencyToday": "Visites aux urgences du jour",
  "frontDesk.awaitingTriage": "En attente de tri",
  "frontDesk.awaitingTriageHint": "Tous les services, en ce moment",
  "frontDesk.infectionAlerts":
    "Alertes infection en attente : {count}. Vérifiez que ces patients portent un masque et attendent à part.",
  "frontDesk.actions": "Actions rapides",
  "frontDesk.action.register": "Enregistrer un patient",
  "frontDesk.action.find": "Trouver un patient",
  "frontDesk.action.checkIn": "Enregistrer en consultation externe",
  "frontDesk.action.quickEmergency": "Enregistrement rapide aux urgences",

  "dashboard.facility.yourModules": "Vos modules",
  "dashboard.facility.yourModulesHint":
    "Les parties de MediFlow que votre rôle peut ouvrir ici.",
  "dashboard.facility.noModulesTitle": "Aucun module pour votre rôle",
  "dashboard.facility.noModulesDescription":
    "Demandez à l'administrateur de votre établissement quels modules vous devez utiliser.",
};
