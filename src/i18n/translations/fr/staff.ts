import type { staffEn } from "../en/staff";
import type { Translations } from "../types";

/* Facility side: workspace and staff management: French texts. */
export const staffFr: Translations<typeof staffEn> = {
  // Workspace (who am I, what may I open)
  "workspace.loading": "Ouverture de votre espace…",
  "workspace.noAccessTitle": "Non disponible pour vous",
  "workspace.noAccessDescription":
    "Votre rôle ne donne pas accès à cette page. Demandez à l'administrateur de votre établissement si vous en avez besoin.",
  "workspace.moduleUnavailable":
    "Ce module n'est pas activé pour votre établissement, ou votre rôle ne permet pas de l'ouvrir.",
  "workspace.backToDashboard": "Retour au tableau de bord",
  "workspace.moduleBuildingTitle": "Ce module est en cours de construction",
  "workspace.moduleBuildingDescription":
    "Il est activé pour votre établissement et votre rôle peut l'utiliser. Ses écrans apparaîtront bientôt ici.",
  "staff.title": "Personnel",
  "staff.description":
    "Les personnes qui travaillent à {facility} et le rôle de chacune.",
  "staff.loading": "Chargement du personnel…",
  "staff.addButton": "Ajouter du personnel",
  "staff.filterByStatus": "Filtrer par statut",
  "staff.filter.all": "Tous",
  "staff.filter.allRoles": "Tous les rôles",
  "staff.search": "Rechercher du personnel",
  "staff.searchPlaceholder": "Rechercher par nom ou e-mail",
  "staff.emptyTitle": "Personne ici",
  "staff.emptyDescription":
    "Aucun membre du personnel ne correspond à ces filtres.",
  "staff.col.person": "Personne",
  "staff.col.role": "Rôle",
  "staff.col.status": "Statut",
  "staff.col.lastSignIn": "Dernière connexion",
  "staff.col.joined": "Arrivée",
  "staff.col.actions": "Actions",
  "staff.actionsFor": "Actions pour {name}",
  "staff.you": "Vous",
  "staff.status.active": "Actif",
  "staff.status.inactive": "Inactif",
  "staff.action.changeRole": "Changer de rôle",
  "staff.action.deactivate": "Désactiver",
  "staff.action.reactivate": "Réactiver",
  "staff.limit.label": "Comptes du personnel utilisés",
  "staff.limit.used": "{count} comptes du personnel utilisés sur {limit}",
  "staff.limit.hint":
    "Votre formule {plan} fixe la limite. Le personnel inactif n'est pas compté.",
  "staff.limit.unlimited": "{count} comptes du personnel actifs",
  "staff.limit.unlimitedHint":
    "Votre formule {plan} n'a pas de limite de personnel.",
  "staff.limit.reached":
    "Vous avez atteint la limite de personnel de votre formule {plan}. Désactivez une personne partie ou demandez à MediFlow une formule supérieure.",
  "staff.add.title": "Ajouter un membre du personnel",
  "staff.add.fullName": "Nom complet",
  "staff.add.fullNamePlaceholder": "ex. Amina Okello",
  "staff.add.email": "E-mail",
  "staff.add.emailHint":
    "Cette adresse sert à se connecter. Si elle a déjà un compte MediFlow, ce compte est utilisé.",
  "staff.add.role": "Rôle",
  "staff.add.rolePlaceholder": "Choisissez un rôle",
  "staff.add.roleRequired": "Choisissez un rôle.",
  "staff.add.submit": "Ajouter",
  "staff.add.doneTitle": "Membre du personnel ajouté",
  "staff.add.done": "{name} a été ajouté(e) comme {role}.",
  "staff.add.password": "Mot de passe",
  "staff.add.existingPassword": "Son mot de passe MediFlow actuel",
  "staff.add.shareNote":
    "Transmettez ce premier mot de passe de façon sécurisée. Dans le système réel, la personne reçoit plutôt une invitation par e-mail.",
  "staff.role.title": "Changer le rôle de {name}",
  "staff.role.hint":
    "Ce que la personne peut voir et faire change dès qu'elle ouvre une page.",
  "staff.role.save": "Enregistrer le rôle",
  "staff.role.done": "Le rôle de {name} a été modifié.",
  "staff.deactivate.title": "Désactiver {name} ?",
  "staff.deactivate.message":
    "Cette personne ne pourra plus se connecter à cet établissement. Son compte et son historique sont conservés, et vous pourrez la réactiver plus tard.",
  "staff.deactivate.confirm": "Désactiver",
  "staff.deactivate.done": "{name} a été désactivé(e).",
  "staff.reactivate.title": "Réactiver {name} ?",
  "staff.reactivate.message":
    "Cette personne pourra de nouveau se connecter, avec le rôle qu'elle avait. Elle compte dans la limite de personnel de votre formule.",
  "staff.reactivate.confirm": "Réactiver",
  "staff.reactivate.done": "{name} a été réactivé(e).",
};
