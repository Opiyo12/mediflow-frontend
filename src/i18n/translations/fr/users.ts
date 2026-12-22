import type { usersEn } from "../en/users";
import type { Translations } from "../types";

/* Global Users: French texts. */
export const usersFr: Translations<typeof usersEn> = {
  // Global Users: the list
  "users.title": "Utilisateurs globaux",
  "users.description":
    "Toutes les personnes ayant un compte MediFlow, et les établissements où elles travaillent.",
  "users.loading": "Chargement des utilisateurs…",
  "users.stats.total": "Tous les comptes",
  "users.stats.totalHint": "Y compris l'équipe MediFlow",
  "users.stats.active": "Peuvent se connecter",
  "users.stats.activeHint": "Compte et établissement actifs",
  "users.stats.locked": "Verrouillés",
  "users.stats.lockedHint": "Bloqués par MediFlow",
  "users.stats.multi": "Plusieurs établissements",
  "users.stats.multiHint": "Travaillent dans 2 établissements ou plus",
  "users.filterLabel": "Filtrer par statut",
  "users.filter.all": "Tous",
  "users.search": "Rechercher par nom ou e-mail",
  "users.facilityFilter": "Établissement",
  "users.allFacilities": "Tous les établissements",
  "users.col.user": "Utilisateur",
  "users.col.worksAt": "Travaille à",
  "users.col.status": "Statut",
  "users.col.lastSignIn": "Dernière connexion",
  "users.mediflowTeam": "Équipe MediFlow · tous les établissements",
  "users.noFacility": "Aucun établissement",
  "users.moreFacilities": "+{count} de plus",
  "users.empty.title": "Aucun utilisateur trouvé",
  "users.empty.description":
    "Essayez une autre recherche, un autre statut ou un autre établissement.",

  // User statuses
  "userStatus.active": "Actif",
  "userStatus.locked": "Verrouillé",
  "userStatus.no_access": "Sans accès",

  // Global Users: one person
  "user.back": "Retour aux utilisateurs globaux",
  "user.loading": "Chargement du compte…",
  "user.resetPassword": "Réinitialiser le mot de passe",
  "user.lock": "Verrouiller le compte",
  "user.unlock": "Déverrouiller le compte",
  "user.cantLockSelf": "Vous ne pouvez pas verrouiller votre propre compte.",
  "user.account": "Compte",
  "user.email": "E-mail",
  "user.created": "Compte créé le",
  "user.lastSignIn": "Dernière connexion",
  "user.status": "Statut",
  "user.workplaces": "Établissements et rôles",
  "user.workplacesHint":
    "Un compte peut travailler dans plusieurs établissements, avec un rôle différent dans chacun.",
  "user.noWorkplaces": "Ce compte n'est lié à aucun établissement.",
  "user.col.facility": "Établissement",
  "user.col.role": "Rôle",
  "user.col.facilityStatus": "Statut de l'établissement",
  "user.col.since": "Depuis",
  "user.formerStaff": "N'y travaille plus",
  "user.superAdminNote":
    "{name} fait partie de l'équipe MediFlow : gère tous les établissements, sans être lié(e) à l'un d'eux.",
  "user.lockedAlert":
    "Ce compte est verrouillé. {name} ne peut se connecter à aucun établissement tant qu'il n'est pas déverrouillé.",
  "user.noAccessAlert":
    "{name} ne peut pas se connecter : aucun établissement actif.",
  "user.lockTitle": "Verrouiller le compte de {name} ?",
  "user.lockMessage":
    "Cette personne ne pourra se connecter à aucun établissement jusqu'au déverrouillage. Ses établissements et rôles sont conservés.",
  "user.unlockTitle": "Déverrouiller le compte de {name} ?",
  "user.unlockMessage":
    "Cette personne pourra de nouveau se connecter dans ses établissements.",
  "user.lockedDone": "Le compte de {name} est verrouillé.",
  "user.unlockedDone": "Le compte de {name} est déverrouillé.",
  "user.resetTitle": "Réinitialiser le mot de passe de {name} ?",
  "user.resetMessage":
    "Son mot de passe actuel ne fonctionnera plus. Vous obtiendrez un mot de passe temporaire à lui transmettre en privé.",
  "user.newPasswordTitle": "Nouveau mot de passe temporaire",
  "user.newPasswordMessage":
    "Transmettez ce mot de passe à {name} en privé. Il n'est affiché qu'une seule fois.",
};
