import type { plansEn } from "../en/plans";
import type { Translations } from "../types";

/* Plans, subscriptions and billing: French texts. */
export const plansFr: Translations<typeof plansEn> = {
  // Plans: names, prices and what they include
  "plan.trial.name": "Essai",
  "plan.basic.name": "Basic",
  "plan.premium.name": "Premium",
  "plan.trial.description": "Essayez MediFlow avant de choisir un forfait.",
  "plan.basic.description":
    "Pour les cliniques et les petits centres de santé.",
  "plan.premium.description":
    "Pour les hôpitaux très actifs avec de nombreux services.",
  "plan.free": "Gratuit",
  "plan.perMonth": "/ mois",
  "plan.priceMonthly": "{price} / mois",
  "plan.days": "{count} jours",
  "plan.feature.trialDays": "Essai gratuit de {count} jours",
  "plan.feature.staff": "Jusqu'à {count} comptes du personnel",
  "plan.feature.unlimitedStaff": "Comptes du personnel illimités",
  "plan.feature.allModules": "Tous les modules",
  "plan.feature.someModules": "Modules de base + {count} autres",
  "plan.support.email": "Assistance par e-mail",
  "plan.support.priority": "Assistance prioritaire par téléphone",

  // Where MediFlow runs
  "deployment.cloud": "MediFlow Cloud",
  "deployment.self_hosted": "Auto-hébergé",
  "deployment.cloud.description":
    "Nous l'hébergeons, le sauvegardons et le mettons à jour.",
  "deployment.self_hosted.description":
    "Fonctionne sur le serveur de l'établissement.",

  // Billing statuses
  "billingStatus.trial": "En essai",
  "billingStatus.trial_ended": "Essai terminé",
  "billingStatus.paid": "À jour",
  "billingStatus.due_soon": "Échéance proche",
  "billingStatus.overdue": "En retard",
  "billing.trialEnds": "L'essai se termine {when}",
  "billing.trialEnded": "L'essai s'est terminé {when}",
  "billing.paidUntil": "Payé jusqu'au {date}",
  "billing.due": "Paiement dû {when}",
  "billing.overdue": "Paiement en retard depuis le {date}",
  "billing.overStaff":
    "{count} comptes du personnel : le forfait en permet {limit}",

  // Subscriptions & Plans page
  "subs.title": "Abonnements et forfaits",
  "subs.description":
    "Le forfait et les paiements de chaque établissement, et le contenu de chaque forfait.",
  "subs.loading": "Chargement des abonnements…",
  "subs.sections": "Sections des abonnements",
  "subs.tab.subscriptions": "Abonnements",
  "subs.tab.plans": "Forfaits",
  "subs.stats.revenue": "Revenu mensuel",
  "subs.stats.revenueHint": "Établissements actifs aux forfaits payants",
  "subs.stats.paying": "Établissements payants",
  "subs.stats.payingHint": "En Basic ou Premium",
  "subs.stats.trials": "En essai",
  "subs.stats.trialsHint": "{count} se terminent sous 7 jours",
  "subs.stats.overdue": "En retard",
  "subs.stats.overdueHint": "Impayés, ou essai terminé",
  "subs.attention.title": "À traiter",
  "subs.attention.description":
    "Essais bientôt terminés, paiements dus et établissements au-delà de leur limite de personnel.",
  "subs.attention.none": "Tous les abonnements sont en règle.",
  "subs.filterLabel": "Filtrer les abonnements",
  "subs.filter.all": "Tous",
  "subs.filter.trial": "Essais",
  "subs.filter.paid": "Forfaits payants",
  "subs.filter.attention": "À traiter",
  "subs.planFilter": "Forfait",
  "subs.allPlans": "Tous les forfaits",
  "subs.search": "Rechercher un établissement",
  "subs.col.facility": "Établissement",
  "subs.col.plan": "Forfait",
  "subs.col.billing": "Facturation",
  "subs.col.staff": "Personnel",
  "subs.col.hosting": "Hébergement",
  "subs.col.actions": "Actions",
  "subs.staffOf": "{count} sur {limit}",
  "subs.staffNoLimit": "{count} · sans limite",
  "subs.empty.title": "Aucun abonnement trouvé",
  "subs.empty.description":
    "Essayez une autre recherche, un autre filtre ou un autre forfait.",
  "subs.archivedNote":
    "Les établissements archivés ne sont pas facturés et n'apparaissent donc pas ici.",

  // Subscription actions and their dialogs
  "sub.changePlan": "Changer de forfait",
  "sub.choosePlan": "Choisir un forfait",
  "sub.extendTrial": "Prolonger l'essai",
  "sub.recordPayment": "Enregistrer un paiement",
  "sub.changePlan.title": "Changer le forfait de {name}",
  "sub.changePlan.current": "Forfait actuel : {plan}",
  "sub.changePlan.fromTrial":
    "L'essai se termine maintenant et le premier paiement est dû aujourd'hui.",
  "sub.changePlan.betweenPaid":
    "La date « payé jusqu'au » ne change pas. Le nouveau prix s'applique dès le prochain paiement.",
  "sub.changePlan.removedModules":
    "Ces modules seront désactivés, car le forfait {plan} ne les inclut pas :",
  "sub.changePlan.overStaff":
    "{name} a {count} comptes du personnel, plus que les {limit} permis par ce forfait. Personne n'est retiré, mais aucun nouveau membre ne pourra être ajouté.",
  "sub.changePlan.done": "{name} est maintenant au forfait {plan}.",
  "sub.extend.title": "Prolonger l'essai de {name}",
  "sub.extend.add": "Ajouter",
  "sub.extend.newEnd": "L'essai se terminera le {date}.",
  "sub.extend.done": "L'essai de {name} se termine maintenant le {date}.",
  "sub.payment.title": "Enregistrer un paiement de {name}",
  "sub.payment.months": "Mois payés",
  "sub.payment.oneMonth": "1 mois",
  "sub.payment.manyMonths": "{count} mois",
  "sub.payment.amount": "Montant",
  "sub.payment.newPaidUntil": "Payé jusqu'au",
  "sub.payment.note":
    "N'enregistrez un paiement qu'une fois l'argent bien reçu.",
  "sub.payment.done": "Paiement enregistré. {name} est payé jusqu'au {date}.",

  // A facility's Subscription tab
  "sub.plan": "Forfait",
  "sub.billing": "Facturation",
  "sub.status": "Statut",
  "sub.since": "Sur ce forfait depuis",
  "sub.trialEndsOn": "Fin de l'essai",
  "sub.paidUntilOn": "Payé jusqu'au",
  "sub.price": "Prix",
  "sub.staffAccounts": "Comptes du personnel",
  "sub.hosting": "Hébergement",
  "sub.serverUrl": "Adresse du serveur",
  "sub.payments": "Historique des paiements",
  "sub.noPayments": "Aucun paiement enregistré pour l'instant.",
  "sub.col.date": "Date",
  "sub.col.period": "Période",
  "sub.col.amount": "Montant",
  "sub.col.paidUntil": "Payé jusqu'au",
  "sub.col.recordedBy": "Enregistré par",
  "sub.archived":
    "Les établissements archivés ne sont pas facturés. Restaurez l'établissement pour modifier son abonnement.",
  "sub.plansLink": "Comparer les forfaits",

  // Plans tab: the plan cards and the "Edit plan" form
  "plans.facilities": "Établissements sur ce forfait : {count}",
  "plans.updated": "Modifié {when}",
  "plans.edit": "Modifier le forfait",
  "plans.edit.title": "Modifier le forfait {plan}",
  "plans.form.price": "Prix mensuel ({currency})",
  "plans.form.priceHint":
    "Par établissement. Le nouveau prix s'applique au prochain paiement de chaque établissement.",
  "plans.form.trialFree": "L'essai est toujours gratuit.",
  "plans.form.trialDays": "Durée de l'essai (jours)",
  "plans.form.trialDaysHint":
    "Entre 7 et 90. S'applique uniquement aux nouveaux essais.",
  "plans.form.staffLimit": "Nombre maximal de comptes du personnel",
  "plans.form.noStaffLimit": "Pas de limite de personnel",
  "plans.form.support": "Assistance",
  "plans.form.modules": "Modules",
  "plans.form.modulesHint": "Les modules de base sont toujours inclus.",
  "plans.form.allModules": "Tous les modules, y compris ceux ajoutés plus tard",
  "plans.form.core": "Base",
  "plans.form.platformOff": "Désactivé sur la plateforme",
  "plans.form.affected":
    "Ces établissements perdront les modules que ce forfait n'inclut plus :",
  "plans.form.save": "Enregistrer le forfait",
  "plans.form.errorPrice": "Saisissez un prix mensuel supérieur à zéro.",
  "plans.form.errorStaff": "Saisissez un nombre entier à partir de 1.",
  "plans.form.errorDays": "Saisissez un nombre de jours entre 7 et 90.",
  "plans.saved": "Le forfait {plan} est enregistré.",
};
