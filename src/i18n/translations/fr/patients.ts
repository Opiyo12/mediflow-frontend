import type { patientsEn } from "../en/patients";
import type { Translations } from "../types";

/* Facility side: patients (Patient registration module): French texts. */
export const patientsFr: Translations<typeof patientsEn> = {
  "patients.title": "Patients",
  "patients.description":
    "Recherchez d'abord le patient. Inscrivez-le seulement s'il n'a pas encore de dossier dans cet établissement.",
  "patients.loading": "Chargement des patients…",
  "patients.loadingOne": "Chargement du patient…",
  "patients.register": "Inscrire un patient",
  "patients.registerNew": "Inscrire un nouveau patient",
  "patients.registerDescription":
    "Les champs marqués * sont obligatoires. Le reste peut être ajouté plus tard.",
  "patients.registerSubmit": "Inscrire le patient",
  "patients.prefilled":
    "Aucun patient ne correspond à « {search} » : votre recherche est déjà reprise dans le formulaire.",
  "patients.search": "Rechercher des patients",
  "patients.searchPlaceholder":
    "Nom, NIP, téléphone ou numéro de pièce, ou scannez une carte",
  "patients.emptyTitle": "Aucun patient pour l'instant",
  "patients.emptyDescription":
    "Inscrivez le premier patient pour ouvrir son dossier.",
  "patients.noMatchTitle": "Aucun patient trouvé",
  "patients.noMatchDescription": "Aucun patient ne correspond à ces filtres.",
  "patients.noMatchFor":
    "Personne ne correspond à « {search} ». Essayez le téléphone ou le NIP. S'il est nouveau, inscrivez-le.",
  "patients.filter.anySex": "Tous les sexes",
  "patients.filter.registered.any": "Inscrits à toute date",
  "patients.filter.registered.today": "Inscrits aujourd'hui",
  "patients.filter.registered.week": "7 derniers jours",
  "patients.filter.registered.month": "30 derniers jours",
  "patients.filter.sortLabel": "Trier par",
  "patients.filter.sort.newest": "Plus récents d'abord",
  "patients.filter.sort.oldest": "Plus anciens d'abord",
  "patients.filter.sort.name": "Nom de famille A–Z",
  "patients.filter.clear": "Effacer",
  "patients.stats.total": "Patients",
  "patients.stats.today": "Inscrits aujourd'hui",
  "patients.stats.month": "Inscrits ce mois-ci",
  "patients.col.patient": "Patient",
  "patients.col.born": "Date de naissance",
  "patients.col.registered": "Inscrit le",
  "patients.hasAllergies": "Allergies",
  "patients.birthEstimated": "≈ {year} (estimée)",
  "patients.sex.female": "Féminin",
  "patients.sex.male": "Masculin",
  "patients.title.mr": "M.",
  "patients.title.mrs": "Mme",
  "patients.title.ms": "Mme",
  "patients.title.miss": "Mlle",
  "patients.title.dr": "Dr",
  "patients.title.master": "Jeune M.",
  "patients.marital.single": "Célibataire",
  "patients.marital.married": "Marié(e)",
  "patients.marital.divorced": "Divorcé(e)",
  "patients.marital.widowed": "Veuf / veuve",
  "patients.marital.separated": "Séparé(e)",
  "patients.idType.none": "Aucune pièce d'identité",
  "patients.idType.nationalId": "Carte nationale d'identité",
  "patients.idType.passport": "Passeport",
  "patients.idType.birthCertificate": "Acte de naissance",
  "patients.idType.refugeeId": "Carte de réfugié",
  "patients.idType.other": "Autre pièce",
  "patients.relationship.parent": "Parent",
  "patients.relationship.spouse": "Conjoint(e)",
  "patients.relationship.child": "Enfant",
  "patients.relationship.sibling": "Frère ou sœur",
  "patients.relationship.relative": "Autre membre de la famille",
  "patients.relationship.friend": "Ami(e)",
  "patients.relationship.other": "Autre",
  "patients.choose": "Choisir…",
  "patients.optional": "Facultatif",
  "patients.required": "Obligatoire",
  "patients.requiredNote": "Champ obligatoire",
  "patients.section.identity": "Identité du patient",
  "patients.section.identityHint":
    "Comme sur la pièce d'identité du patient, s'il en a une.",
  "patients.section.identification": "Identification",
  "patients.section.identificationHint":
    "Une pièce d'identité aide à trouver le bon dossier et évite les doublons.",
  "patients.section.contact": "Contact et adresse",
  "patients.section.contactHint":
    "Comment joindre le patient, et où il habite.",
  "patients.field.phoneHint":
    "Pas de téléphone ? Laissez vide et indiquez celui de la personne à contacter ci-dessous.",
  "patients.noPhoneNotice":
    "Le patient n'a pas de téléphone : le nom, le lien et le téléphone de la personne à contacter sont nécessaires pour le joindre.",
  "patients.rule.contactRequired":
    "Saisissez le téléphone du patient, ou celui de la personne à contacter s'il n'en a pas.",
  "patients.section.nextOfKin": "Personne à contacter",
  "patients.section.nextOfKinHint": "Qui appeler en cas d'urgence.",
  "patients.section.registration": "Inscription",
  "patients.birthMode.label": "Date de naissance ou âge",
  "patients.birthMode.date": "Date",
  "patients.birthMode.age": "Âge seul",
  "patients.field.title": "Civilité",
  "patients.field.firstName": "Prénom",
  "patients.field.middleName": "Deuxième prénom",
  "patients.field.lastName": "Nom de famille",
  "patients.field.fullName": "Nom complet",
  "patients.field.sex": "Sexe",
  "patients.field.dateOfBirth": "Date de naissance",
  "patients.field.ageHint": "Enregistré comme date de naissance estimée.",
  "patients.field.maritalStatus": "Situation familiale",
  "patients.field.idType": "Pièce d'identité",
  "patients.field.idNumber": "Numéro de pièce",
  "patients.field.nationality": "Nationalité",
  "patients.field.nationalityPlaceholder": "ex. Ougandaise",
  "patients.field.occupation": "Profession",
  "patients.field.phone": "Téléphone",
  "patients.field.alternativePhone": "Autre téléphone",
  "patients.field.email": "E-mail",
  "patients.field.address": "Adresse",
  "patients.field.village": "Village, quartier ou rue",
  "patients.field.villagePlaceholder": "ex. Quartier du Lac",
  "patients.field.town": "Ville",
  "patients.field.district": "District ou région",
  "patients.field.country": "Pays",
  "patients.field.kinName": "Nom complet",
  "patients.field.kinRelationship": "Lien",
  "patients.field.kinPhone": "Téléphone",
  "patients.field.payerName.insurance": "Assureur",
  "patients.field.payerPlaceholder.insurance":
    "ex. Assurance maladie nationale",
  "patients.field.memberNumber": "Numéro d'adhérent",
  "patients.field.allergies": "Allergies",
  "patients.field.allergiesPlaceholder":
    "ex. Pénicilline, arachides. Laisser vide si aucune n'est connue.",
  "patients.field.registeredAt": "Inscrit le",
  "patients.field.registeredBy": "Inscrit par",
  "patients.field.updatedAt": "Dernière mise à jour",
  "patients.preview.title": "Nouveau patient",
  "patients.preview.editTitle": "Dossier patient",
  "patients.preview.noName": "Nom pas encore saisi",
  "patients.preview.numberOnSave": "Attribué à l'enregistrement",
  "patients.preview.sections": "Sections du formulaire",
  "patients.preview.state.done": "rempli",
  "patients.preview.state.error": "contient une erreur",
  "patients.preview.state.empty": "non rempli",
  "patients.done.title": "Patient inscrit",
  "patients.done.description":
    "{name} a maintenant un dossier patient dans cet établissement.",
  "patients.done.step1":
    "Imprimez la carte patient, ou envoyez-la sur le téléphone du patient.",
  "patients.done.step2":
    "Demandez-lui de l'apporter à chaque visite, imprimée ou sur son téléphone : le code QR ouvre son dossier aussitôt.",
  "patients.done.another": "Inscrire un autre",
  "patients.done.open": "Ouvrir le dossier patient",
  "patients.checkIn": "Enregistrer en consultation externe",
  "patients.card.title": "Carte patient",
  "patients.card.button": "Carte patient",
  "patients.card.print": "Imprimer la carte",
  "patients.card.number": "NIP",
  "patients.card.born": "Né(e) le",
  "patients.card.download": "Télécharger",
  "patients.card.share": "Partager",
  "patients.card.shareTitle": "Carte patient {number}",
  "patients.card.qrLabel": "Code QR : scannez pour ouvrir le dossier patient",
  "patients.card.digitalHint":
    "Imprimez-la, ou téléchargez-la ou partagez-la pour que le patient la garde sur son téléphone. Le code QR se scanne sur papier comme sur écran.",
  "patients.scan.finding": "Ouverture du dossier patient…",
  "patients.scan.notFoundTitle": "Carte non reconnue",
  "patients.scan.search": "Rechercher un patient",
  "patients.card.footer": "Apportez cette carte à chaque visite · {phone}",
  "patients.banner.label": "Bandeau patient",
  "patients.banner.born": "Né(e) le",
  "patients.banner.allergies": "Allergies : {allergies}",
  "patients.tab.visits": "Visites",
  "patients.tab.results": "Résultats",
  "patients.tab.history": "Historique des modifications",

  // Historique des corrections (BR-REG-19 à 22)
  "patients.field.updatedBy": "Dernière modification par",
  "patients.correction.reason": "Motif de la correction",
  "patients.correction.reasonHint":
    "Les noms, le sexe, la date de naissance et les pièces d'identité ne se corrigent qu'avec un motif, p. ex. « Orthographe corrigée d'après la carte d'identité ».",
  "patients.correction.reasonRequired":
    "Indiquez le motif de cette correction (au moins {min} caractères).",
  "patients.correction.kind.update": "Dossier corrigé",
  "patients.correction.kind.completion": "Enregistrement complété",
  "patients.correction.kind.allergies":
    "Allergies renseignées en consultation",
  "patients.correction.kind.merge": "Dossiers fusionnés",
  "patients.correction.reasonLabel": "Motif : {reason}",
  "patients.correction.registered": "Enregistré par {name}",
  "patients.correction.empty":
    "Aucune modification depuis l'enregistrement du patient.",
  "patients.correction.note":
    "Chaque modification est conservée ici avec son auteur et sa date. Les entrées ne peuvent être ni modifiées ni supprimées.",
  "patients.correction.field.payerName": "Nom du payeur",
  "patients.correction.field.mergedFrom": "Fusionné depuis",
  "patients.correction.field.mergedInto": "Fusionné dans",
  "patients.edit": "Modifier les données démographiques",
  "patients.editTitle": "Modifier {name}",
  "patients.saveChanges": "Enregistrer",
  "patients.saved":
    "Les données démographiques du patient ont été enregistrées.",
  "patients.noKin": "Aucune personne à contacter.",
  "patients.visits.emptyTitle": "Aucune visite pour l'instant",
  "patients.visits.emptyDescription":
    "Les visites aux urgences et en consultation apparaîtront ici.",
  "patients.record": "Dossier patient",
  "patients.tab.demographics": "Données démographiques",
  "patients.col.payer": "Payeur",
  "patients.filter.anyPayer": "Tous les payeurs",
  "patients.section.payer": "Payeur",
  "patients.section.payerHint":
    "Qui paie les soins du patient. Cela peut changer à chaque visite.",
  "patients.payer.cash": "Paiement direct",
  "patients.payer.cashHint": "Le patient paie à la caisse.",
  "patients.payer.insurance": "Assurance",
  "patients.payer.insuranceHint":
    "Un assureur ou une mutuelle paie tout ou partie.",
  "patients.payer.corporate": "Entreprise",
  "patients.payer.corporateHint":
    "Un employeur ou un organisme paie selon une convention.",
  "patients.field.payerName.corporate": "Entreprise",
  "patients.field.payerPlaceholder.corporate": "ex. Société des eaux",
  "patients.field.employeeNumber": "Matricule",
  "patients.section.allergies": "Allergies et alertes",
  "patients.section.allergiesHint":
    "Affichées sur le bandeau patient pour que chaque soignant les voie. Si vous ne savez pas, laissez « Non renseigné » : ne devinez jamais.",
  "patients.field.allergyStatus": "Statut allergique",
  "patients.allergyStatus.unknown": "Non renseigné",
  "patients.allergyStatus.none": "Aucune allergie connue",
  "patients.allergyStatus.known": "Allergies connues",
  "patients.banner.allergiesUnknown": "Allergies non renseignées",
  "patients.field.mrn": "NIP",
  "patients.field.estimatedAge": "Âge estimé",
  "patients.field.ageYears": "Ans",
  "patients.field.ageMonths": "Mois",
  "patients.age.days.one": "{count} jour",
  "patients.age.days.other": "{count} jours",
  "patients.age.months.one": "{count} mois",
  "patients.age.months.other": "{count} mois",
  "patients.age.years.one": "{count} an",
  "patients.age.years.other": "{count} ans",
  "patients.guardianNotice":
    "Ce patient a moins de 18 ans. Indiquez un parent ou un tuteur comme personne à contacter.",
  "patients.relationship.guardian": "Tuteur",
  "patients.existing.idTitle": "Cette pièce est déjà enregistrée",
  "patients.existing.idDescription":
    "Un autre dossier patient a la même pièce d'identité. Une personne n'a qu'un dossier : ouvrez-le. Si le numéro est mal saisi, revenez le corriger.",
  "patients.existing.duplicateTitle": "Doublons possibles",
  "patients.existing.duplicateDescription":
    "Ces dossiers semblent concerner la même personne. Vérifiez avec le patient avant de créer un nouveau dossier.",
  "patients.existing.open": "Ouvrir le dossier",
  "patients.existing.back": "Retour au formulaire",
  "patients.existing.registerAnyway": "Personne différente : inscrire",
  "patients.existing.reason.sameId": "Même pièce",
  "patients.existing.reason.samePhone": "Même téléphone",
  "patients.existing.reason.sameNameAndBirthYear":
    "Même nom et année de naissance",
  "patients.rule.required": "{label} : obligatoire.",
  "patients.rule.nameTooLong": "Utilisez au plus {max} caractères.",
  "patients.rule.nameCharacters":
    "Utilisez uniquement des lettres, espaces, traits d'union ou apostrophes.",
  "patients.rule.phoneRequired": "Saisissez un numéro de téléphone.",
  "patients.rule.phoneInvalid": "Saisissez un numéro de 9 à 15 chiffres.",
  "patients.rule.dateOfBirthRequired":
    "Saisissez la date de naissance ou l'âge estimé.",
  "patients.rule.dateInvalid": "Saisissez une date valide.",
  "patients.rule.dateInFuture":
    "La date de naissance ne peut pas être dans le futur.",
  "patients.rule.dateTooOld":
    "La date de naissance ne peut pas dater de plus de {max} ans.",
  "patients.rule.sexRequired": "Choisissez le sexe du patient.",
  "patients.rule.idTypeRequired":
    "Choisissez la pièce d'identité de ce numéro.",
  "patients.rule.emailInvalid": "Saisissez une adresse e-mail valide.",
  "patients.rule.guardianNeeded":
    "Un patient de moins de 18 ans doit avoir un parent ou un tuteur.",
  "patients.rule.relationshipRequired": "Choisissez le lien avec le patient.",
  "patients.rule.allergiesRequired":
    "Indiquez les allergies, ou changez le statut allergique.",
  "patients.rule.ageRequired": "Saisissez l'âge estimé.",
  "patients.rule.ageYears": "Saisissez des années de 0 à {max}.",
  "patients.rule.ageMonths": "Saisissez des mois de 0 à 11.",
  "patients.error.notFound": "Ce dossier patient est introuvable.",
  "patients.error.mrnNotFound":
    "Aucun dossier patient n'a le NIP {mrn} dans cet établissement.",
  "patients.error.idInUse":
    "Cette pièce d'identité figure déjà sur le dossier {mrn}.",
  "patients.error.changedMeanwhile":
    "Quelqu'un d'autre a modifié ce dossier pendant votre saisie. Chargez la dernière version, puis refaites vos modifications.",
  "patients.loadLatest": "Charger la dernière version",
  "patients.sex.unknown": "Inconnu",
  "patients.age.unknown": "Âge inconnu",
  "patients.birthUnknown": "Inconnue",
  "patients.temporary.chip": "Dossier provisoire · {alias}",
  "patients.picker.none":
    "Aucun patient ne correspond. Vérifiez l'orthographe, ou cherchez par NIP ou téléphone.",
  "patients.picker.results": "Patients correspondants",
  "patients.visits.loading": "Chargement des visites…",
  "patients.visits.type.emergency": "Urgences",
  "patients.visits.type.outpatient": "Consultation externe",
  "patients.identify.title": "Dossier provisoire des urgences",
  "patients.identify.description":
    "Créé pendant les soins d'urgence. Une fois le patient stabilisé et identifié : s'il a déjà un dossier, fusionnez celui-ci dedans ; sinon, complétez l'inscription.",
  "patients.identify.merge": "Fusionner avec un dossier existant",
  "patients.identify.complete": "Compléter l'inscription",
  "patients.identify.askToMerge":
    "La fusion de dossiers demande la permission « fusionner des dossiers patients » : demandez à votre administrateur.",
  "patients.complete.title": "Compléter l'inscription",
  "patients.complete.submit": "Compléter l'inscription",
  "patients.complete.notice":
    "Ce dossier a été créé aux urgences sous {alias}. Remplissez tous les champs obligatoires : il devient alors un dossier patient normal avec le même NIP.",
  "patients.existing.mergeInstead":
    "Si l'un d'eux est la même personne, revenez au dossier provisoire et fusionnez-le plutôt dans le sien.",
  "patients.existing.saveAnyway": "Personne différente : enregistrer",
  "patients.merge.title": "Fusionner avec un dossier existant",
  "patients.merge.description":
    "Trouvez le dossier du patient. Tout ce qui a été enregistré sous {alias} y sera déplacé.",
  "patients.merge.from": "Dossier provisoire",
  "patients.merge.into": "Dossier du patient",
  "patients.merge.mismatch.sex": "Le sexe est différent sur les deux dossiers.",
  "patients.merge.mismatch.age":
    "L'âge estimé est très différent de celui du dossier.",
  "patients.merge.whatHappens": "Ce qui se passe",
  "patients.merge.effect.visits":
    "Les visites et le tri passent sur le dossier du patient.",
  "patients.merge.effect.allergies":
    "Les allergies notées aux urgences y sont ajoutées.",
  "patients.merge.effect.kept":
    "{alias} est conservé comme historique et renvoie au dossier du patient. Cela ne peut pas être annulé ici.",
  "patients.merge.reason": "Comment le patient a-t-il été identifié ?",
  "patients.merge.reasonHint":
    "ex. « Carte d'identité montrée par son épouse ».",
  "patients.merge.check": "J'ai confirmé qu'il s'agit de la même personne.",
  "patients.merge.checkRequired": "Confirmez l'identité avant de fusionner.",
  "patients.merge.submit": "Fusionner les dossiers",
  "patients.merge.error.same":
    "Un dossier ne peut pas être fusionné avec lui-même.",
  "patients.merge.error.notTemporary":
    "Seul un dossier provisoire des urgences peut être fusionné.",
  "patients.merge.error.targetNotConfirmed":
    "Fusionnez avec un dossier patient confirmé.",
  "patients.merge.error.reason":
    "Indiquez comment le patient a été identifié (au moins {min} caractères).",
  "patients.merge.error.twoOpenVisits":
    "Les deux dossiers ont une visite ouverte. Clôturez-en une d'abord.",
  "patients.merged.notice":
    "Le dossier provisoire {alias} a été fusionné avec {mrn} le {date} par {name}.",
  "patients.merged.open": "Ouvrir le dossier {mrn}",
  "patients.merged.done":
    "Le dossier provisoire {alias} a été fusionné avec ce dossier.",
  "patients.error.merged":
    "Ce dossier a été fusionné avec {mrn}. Utilisez ce dossier.",
};
