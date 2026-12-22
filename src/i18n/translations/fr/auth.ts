import type { authEn } from "../en/auth";
import type { Translations } from "../types";

/* Sign-in pages and the brand panel next to them: French texts. */
export const authFr: Translations<typeof authEn> = {
  // Sign in
  "login.pageTitle": "Connexion",
  "login.title": "Connexion à",
  "login.subtitle":
    "Bon retour. Saisissez les informations de votre compte pour continuer.",
  "login.email": "Adresse e-mail",
  "login.emailPlaceholder": "vous@hopital.com",
  "login.password": "Mot de passe",
  "login.passwordPlaceholder": "Saisissez votre mot de passe",
  "login.passwordRequired": "Le mot de passe est obligatoire.",
  "login.rememberMe": "Rester connecté",
  "login.forgot": "Mot de passe oublié ?",
  "login.submit": "Se connecter",
  "login.submitting": "Connexion…",
  "login.noAccount":
    "Pas de compte ? Demandez à l'administrateur de votre établissement.",
  "login.demo.title": "Comptes de démonstration (API fictive)",
  "login.demo.password": "Mot de passe pour tous :",
  "login.demo.superAdmin": "Super administrateur · Tous les établissements",
  "forgot.pageTitle": "Réinitialiser le mot de passe",
  "forgot.title": "Réinitialisez votre mot de passe",
  "forgot.subtitle":
    "Saisissez votre e-mail professionnel et nous vous enverrons les instructions pour réinitialiser votre mot de passe.",
  "forgot.submit": "Envoyer les instructions",
  "forgot.submitting": "Envoi…",
  "forgot.back": "Retour à la connexion",
  "forgot.sentBefore": "Si un compte existe pour",
  "forgot.sentAfter":
    ", nous avons envoyé les instructions pour réinitialiser le mot de passe.",
  "brand.headline": "Les opérations hospitalières, organisées.",
  "brand.subline": "Chaque service, un seul système connecté.",
  "brand.footer": "Réservé au personnel hospitalier autorisé",
  "brand.registration": "Enregistrement",
  "brand.registrationText": "Trouvez et enregistrez les patients rapidement",
  "brand.queue": "File d'attente et triage",
  "brand.queueText": "Suivez chaque patient dès son arrivée",
  "brand.consultation": "Consultation",
  "brand.consultationText": "Diagnostics et ordonnances électroniques",
  "brand.laboratory": "Laboratoire",
  "brand.laboratoryText": "Résultats envoyés directement au médecin",
  "brand.pharmacy": "Pharmacie",
  "brand.pharmacyText": "Délivrance, stock et alertes de péremption",
  "brand.billing": "Facturation",
  "brand.billingText": "Factures, paiements et assurances",
};
