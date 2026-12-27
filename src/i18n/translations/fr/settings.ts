import type { settingsEn } from "../en/settings";
import type { Translations } from "../types";

/* Facility side: settings (Facility Admin): French texts. */
export const settingsFr: Translations<typeof settingsEn> = {
  // Settings: facility profile and logo
  "settings.title": "Profil de l'établissement",
  "settings.description":
    "Le logo de votre établissement et les informations imprimées sur les cartes patient.",
  "settings.logo.title": "Logo",
  "settings.logo.description":
    "Affiché sur les cartes patient, imprimées et numériques.",
  "settings.logo.has": "Votre logo figure sur chaque carte patient.",
  "settings.logo.none":
    "Pas encore de logo : les cartes affichent les initiales de l'établissement.",
  "settings.logo.upload": "Téléverser un logo",
  "settings.logo.change": "Changer le logo",
  "settings.logo.remove": "Retirer",
  "settings.logo.hint":
    "PNG, JPEG ou WebP, 2 Mo maximum. Une image carrée rend le mieux.",
  "settings.logo.wrongType": "Choisissez une image PNG, JPEG ou WebP.",
  "settings.logo.tooBig":
    "Cette image dépasse 2 Mo. Choisissez-en une plus petite.",
  "settings.logo.saved":
    "Logo enregistré. Les nouvelles cartes et les réimpressions l'affichent.",
  "settings.logo.removed":
    "Logo retiré. Les cartes affichent de nouveau vos initiales.",
  "settings.preview.title": "Aperçu de la carte patient",
  "settings.preview.description":
    "Un patient fictif, pour voir à quoi ressemble votre carte.",
  "settings.details.title": "Informations de l'établissement",
  "settings.details.description":
    "Pour les modifier, contactez le support MediFlow.",
  "settings.details.name": "Nom",
  "settings.details.phone": "Téléphone",
  "settings.details.email": "E-mail",
  "settings.details.address": "Localisation",

  // Laboratory settings
  "settings.lab.title": "Laboratoire",
  "settings.lab.description":
    "Comment les résultats sont validés avant d'être transmis aux cliniciens.",
  "settings.lab.selfVerification": "Autoriser l'auto-validation",
  "settings.lab.selfVerificationHint":
    "Désactivé (recommandé) : une seconde personne valide chaque résultat. À activer seulement si une personne travaille seule au laboratoire.",
  "settings.lab.selfVerificationOn":
    "L'auto-validation est activée. Chaque compte rendu auto-validé est marqué et enregistré dans le journal d'audit.",
};
