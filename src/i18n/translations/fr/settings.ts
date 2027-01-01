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

  // Billing settings
  "settings.billing.title": "Facturation",
  "settings.billing.description":
    "Quand les patients payant comptant règlent, la devise et ce que couvrent les assureurs ou entreprises par visite.",
  "settings.billing.rule": "Quand les patients payant comptant règlent-ils ?",
  "settings.billing.rule.before_service": "Avant chaque service (recommandé)",
  "settings.billing.rule.before_serviceHint":
    "Le patient règle à la caisse avant la consultation, avant le prélèvement et avant la délivrance des médicaments. Meilleur contrôle de l'argent.",
  "settings.billing.rule.at_end": "À la fin de la visite",
  "settings.billing.rule.at_endHint":
    "Les soins ne sont jamais bloqués. Tout va sur une facture, réglée avant le départ. Les factures impayées restent à la caisse.",
  "settings.billing.ruleNote":
    "Dans les deux cas, les patients assurés ou d'entreprise sont sur compte, et les urgences ne sont jamais bloquées.",
  "settings.billing.currency": "Devise",
  "settings.billing.limit": "Plafond sur compte par visite",
  "settings.billing.limitHint":
    "Le maximum couvert par visite par un assureur ou une entreprise ; au-delà le patient paie. 0 = sans plafond.",
  "settings.billing.save": "Enregistrer les paramètres de facturation",
  "settings.billing.saved": "Paramètres de facturation enregistrés.",
};
