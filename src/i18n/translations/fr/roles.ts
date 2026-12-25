import type { rolesEn } from "../en/roles";
import type { Translations } from "../types";

/* Roles & Permissions: French texts. */
export const rolesFr: Translations<typeof rolesEn> = {
  // Built-in role descriptions (their names are role.* in common.ts)
  "roleDescription.facility_admin":
    "Dirige l'établissement : personnel, paramètres et tous les modules",
  "roleDescription.receptionist":
    "Enregistre les patients, planifie les visites et gère les files d'attente",
  "roleDescription.nurse":
    "Prend les signes vitaux, donne les soins et les médicaments dans les services",
  "roleDescription.doctor":
    "Reçoit les patients, prescrit des examens et des traitements, hospitalise",
  "roleDescription.lab_technician":
    "Prélève les échantillons, réalise les analyses et valide les résultats",
  "roleDescription.pharmacist": "Délivre les médicaments et gère le stock",
  "roleDescription.cashier":
    "Encaisse les paiements, émet les reçus et gère les assurances",
  "permissionAction.view": "Voir",
  "permissionAction.create": "Créer",
  "permissionAction.edit": "Modifier",
  "permissionAction.delete": "Supprimer",
  "permissionAction.approve": "Approuver",
  "permissionGroup.administration": "Administration",
  "permissionArea.staff": "Comptes du personnel",
  "permissionArea.settings": "Paramètres de l'établissement",
  "approveMeans.discharge": "valider la sortie d'un patient",
  "approveMeans.laboratory": "vérifier et publier les résultats",
  "approveMeans.radiology": "valider les comptes rendus d'imagerie",
  "approveMeans.blood_bank": "délivrer du sang pour un patient",
  "approveMeans.pharmacy": "ajustements et mises au rebut du stock",
  "approveMeans.billing": "remises, exonérations et remboursements",
  "approveMeans.insurance": "envoyer les demandes aux assureurs",
  "approveMeans.inventory": "bons de commande",
  "approveMeans.hr": "congés et changements de garde",
  "roles.title": "Rôles et autorisations",
  "roles.description":
    "Les rôles de départ de chaque établissement, et ce que chaque rôle peut faire.",
  "roles.loading": "Chargement des rôles…",
  "roles.none": "Aucun rôle trouvé.",
  "roles.new": "Nouveau rôle",
  "roles.listTitle": "Rôles",
  "roles.listDescription": "{total} rôles · {custom} personnalisés",
  "roles.fullAccess": "Accès complet",
  "roles.builtIn": "Intégré",
  "roles.custom": "Personnalisé",
  "roles.permissionCount.one": "{count} autorisation",
  "roles.permissionCount.other": "{count} autorisations",
  "roles.staffCount.one": "{count} membre du personnel",
  "roles.staffCount.other": "{count} membres du personnel",
  "roles.header.usage":
    "{count} autorisations sur {total} · {staff} dans tous les établissements",
  "roles.editDetails": "Modifier les détails",
  "roles.duplicate": "Dupliquer",
  "roles.delete": "Supprimer",
  "roles.deleteBlocked":
    "Du personnel a encore ce rôle. Attribuez-lui d'abord un autre rôle.",
  "roles.fullAccessNote":
    "{name} peut tout faire dans son établissement : ses autorisations ne peuvent pas être modifiées.",
  "roles.rulesNote":
    "Créer, Modifier, Supprimer et Approuver donnent aussi Voir. Une autorisation ne s'applique que dans les établissements où son module est activé.",
  "roles.saved":
    "Autorisations de {name} enregistrées. Elles s'appliquent à tous les établissements.",
  "roles.created": "{name} créé. Choisissez maintenant ce qu'il peut faire.",
  "roles.unsaved.one": "{count} modification non enregistrée",
  "roles.unsaved.other": "{count} modifications non enregistrées",
  "roles.unsavedTo": "sur {name}",
  "roles.discard": "Annuler les modifications",
  "roles.save": "Enregistrer",
  "roles.discardTitle": "Abandonner vos modifications de {name} ?",
  "roles.discardMessage":
    "Les autorisations cochées ou décochées n'ont pas été enregistrées.",
  "roles.discardConfirm": "Abandonner les modifications",
  "roles.deleteTitle": "Supprimer le rôle {name} ?",
  "roles.deleteMessage":
    "Il ne sera plus proposé aux établissements. Cette action est irréversible.",
  "roles.deleteConfirm": "Supprimer le rôle",
  "roles.copyName": "{name} (copie)",
  "roles.matrix.area": "Domaine",
  "roles.matrix.moduleOff": "Module désactivé",
  "roles.matrix.approve": "Approuver : {text}",
  "roles.matrix.notAvailable": "Non disponible",
  "roles.form.newTitle": "Nouveau rôle",
  "roles.form.editTitle": "Modifier les détails du rôle",
  "roles.form.name": "Nom",
  "roles.form.namePlaceholder": "ex. Manipulateur radio",
  "roles.form.description": "Que fait ce rôle ?",
  "roles.form.descriptionPlaceholder": "ex. Réalise les radios et les scanners",
  "roles.form.copyFrom": "Partir des autorisations de",
  "roles.form.copyHint": "Vous pourrez modifier chaque autorisation ensuite.",
  "roles.form.startEmpty": "Aucun rôle : partir de zéro",
  "roles.form.nameRequired": "Saisissez un nom pour le rôle.",
  "roles.form.create": "Créer le rôle",
  "roles.form.save": "Enregistrer",

  // Merge permission
  "approveMeans.opd": "signer les notes de consultation",
  "approveMeans.registration": "fusionner des dossiers patients",
};
