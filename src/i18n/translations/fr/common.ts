import type { commonEn } from "../en/common";
import type { Translations } from "../types";

/* Words and frame used everywhere: menu, top bar, account menu, roles: French texts. */
export const commonFr: Translations<typeof commonEn> = {
  // Sidebar menu
  "nav.overview": "Vue d'ensemble",
  "nav.dashboard": "Tableau de bord",
  "nav.platformManagement": "Gestion de la plateforme",
  "nav.medicalFacilities": "Établissements de santé",
  "nav.allFacilities": "Tous les établissements",
  "nav.registerFacility": "Enregistrer un établissement",
  "nav.globalUsers": "Utilisateurs globaux",
  "nav.moduleManagement": "Gestion des modules",
  "nav.rolesPermissions": "Rôles et autorisations",
  "nav.platformOperations": "Opérations de la plateforme",
  "nav.subscriptions": "Abonnements et forfaits",
  "nav.reports": "Analyses et rapports",
  "nav.auditLogs": "Journaux d'audit",
  "nav.support": "Assistance et incidents",

  // The frame around every page: sidebar and top bar
  // Kept short: it must fit under the logo.
  "shell.platformAdministration": "Administration",
  "shell.platformWorkspace": "Plateforme MediFlow",
  "shell.facility": "Établissement",
  "shell.mainMenu": "Menu principal",
  "shell.openMenu": "Ouvrir le menu",
  "shell.closeMenu": "Fermer le menu",
  "shell.collapseSidebar": "Réduire la barre latérale",
  "shell.expandSidebar": "Agrandir la barre latérale",

  // Account menu (avatar, top right)
  "account.menu": "Menu du compte",
  "account.dashboard": "Tableau de bord",
  "account.signOut": "Se déconnecter",

  // Light / dark mode and language
  "theme.darkMode": "Mode sombre",
  "theme.switchToDark": "Passer en mode sombre",
  "theme.switchToLight": "Passer en mode clair",
  "language.label": "Langue",

  // Words used on many pages
  "common.cancel": "Annuler",
  "common.copy": "Copier",
  "common.copied": "Copié",
  "common.done": "Terminé",
  "common.never": "Jamais",
  "common.open": "Ouvrir {name}",

  // Roles
  "role.super_admin": "Super administrateur",
  "role.facility_admin": "Administrateur d'établissement",
  "role.receptionist": "Réceptionniste",
  "role.nurse": "Infirmier(ère)",
  "role.doctor": "Médecin",
  "role.lab_technician": "Technicien de laboratoire",
  "role.pharmacist": "Pharmacien",
  "role.cashier": "Caissier",

  // Shared UI pieces
  "common.loading": "Chargement…",
  "common.showPassword": "Afficher le mot de passe",
  "common.hidePassword": "Masquer le mot de passe",
  "common.capsLockOn": "La touche Verr. Maj est activée.",

  // Form checks (lib/validation.ts) and the 404 page
  "validation.required": "Champ obligatoire : {field}.",
  "validation.emailRequired": "L'e-mail est obligatoire.",
  "validation.emailInvalid": "Saisissez une adresse e-mail valide.",
  "validation.phoneRequired": "Le numéro de téléphone est obligatoire.",
  "validation.phoneInvalid": "Saisissez un numéro de téléphone valide.",
  "notFound.pageTitle": "Page introuvable",
  "notFound.title": "Page introuvable",
  "notFound.description": "La page que vous cherchez n'existe pas.",
  "notFound.home": "Aller à l'accueil",

  // Facility menu
  "nav.administration": "Administration",
  "nav.staff": "Personnel",

  // Pagination and printing
  "common.pagination.label": "Pages",
  "common.pagination.showing": "{from}–{to} sur {total}",
  "common.pagination.previous": "Précédent",
  "common.pagination.next": "Suivant",
  "common.pagination.page": "Page {page} sur {pageCount}",
  "common.print": "Imprimer",

  // Dialogs
  "common.close": "Fermer",

  // Facility menu: settings
  "nav.settings": "Paramètres",

  // Unsaved changes prompt
  "common.unsaved.title": "Quitter sans enregistrer ?",
  "common.unsaved.message":
    "Vous avez des modifications non enregistrées. Si vous quittez maintenant, elles seront perdues.",
  "common.unsaved.leave": "Quitter sans enregistrer",

  // Yes / no
  "common.yes": "Oui",
  "common.no": "Non",
};
