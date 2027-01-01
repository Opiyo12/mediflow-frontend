import type { billingEn } from "../en/billing";
import type { Translations } from "../types";

/* Billing: French texts. */
export const billingFr: Translations<typeof billingEn> = {
  // Billing: cashier, bills, receipts, refunds, shifts, price list
  "billing.title": "Facturation",
  "billing.description":
    "Votre session de caisse, les patients à encaisser, les remboursements à effectuer et les reçus du jour.",
  "billing.loading": "Chargement de la facturation…",
  "billing.awaitingPayment": "En attente de paiement",
  "billing.heldHint":
    "En attente de paiement à la caisse : votre établissement demande aux patients payant comptant de régler avant le service.",
  "billing.heldHintLab":
    "En attente de paiement à la caisse avant le prélèvement.",
  "billing.item.CONSULT_NEW": "Consultation (nouvelle visite)",
  "billing.item.CONSULT_FOLLOWUP": "Consultation (suivi)",
  "billing.item.EMERGENCY": "Passage aux urgences",
  "billing.status.unpaid": "Non payé",
  "billing.status.paid": "Payé",
  "billing.status.on_account": "Sur compte",
  "billing.status.waived": "Exonéré",
  "billing.status.void": "Annulé",
  "billing.status.refund_due": "Remboursement dû",
  "billing.status.refund_approved": "Remboursement approuvé",
  "billing.status.refunded": "Remboursé",
  "billing.payer.self": "Patient (comptant)",
  "billing.method.cash": "Espèces",
  "billing.method.mobile_money": "Mobile money",
  "billing.method.card": "Carte",
  "billing.queue.label": "Afficher",
  "billing.queue.due": "À encaisser",
  "billing.queue.refunds": "Remboursements dus",
  "billing.queue.receipts": "Reçus du jour",
  "billing.queue.empty": "Rien pour le moment.",
  "billing.queue.leftUnpaid": "Visite close, impayée",
  "billing.shift.closedTitle": "Ouvrir votre session de caisse",
  "billing.shift.closedHint":
    "Comptez le fonds de caisse déjà présent, puis ouvrez votre session. Les paiements ne sont encaissés que pendant une session ouverte.",
  "billing.shift.float": "Fonds de caisse",
  "billing.shift.open": "Ouvrir la session",
  "billing.shift.openTitle": "Votre session de caisse",
  "billing.shift.openedAt": "Ouverte depuis {time}",
  "billing.shift.inDrawer": "Espèces attendues en caisse",
  "billing.shift.close": "Clôturer la session",
  "billing.shift.closeTitle": "Clôturer votre session de caisse",
  "billing.shift.closeHint":
    "Comptez les espèces en caisse et saisissez le total. Le mobile money et la carte sont vérifiés sur leurs propres relevés.",
  "billing.shift.counted": "Espèces comptées",
  "billing.shift.balanced": "Équilibrée : {amount} attendus et comptés.",
  "billing.shift.difference":
    "Attendu {expected}. Écart {difference} : expliquez-le ci-dessous. La direction le verra.",
  "billing.shift.note": "Pourquoi cet écart ?",
  "billing.shift.noteHint": "Au moins 10 caractères.",
  "billing.shifts.title": "Sessions de caisse",
  "billing.shifts.description":
    "Les sessions de chaque caissier : les encaissements, les espèces attendues et comptées, et les écarts.",
  "billing.shifts.none": "Aucune session pour l'instant.",
  "billing.shifts.cashier": "Caissier",
  "billing.shifts.period": "Ouverte → clôturée",
  "billing.shifts.open": "Ouverte",
  "billing.shifts.expected": "Espèces attendues",
  "billing.shifts.counted": "Espèces comptées",
  "billing.shifts.difference": "Écart",
  "billing.bill.title": "Facture",
  "billing.bill.description": "Visite {visitNumber}",
  "billing.bill.deferred":
    "Visite aux urgences : les soins d'abord. La facture est réglée une fois le patient stabilisé.",
  "billing.bill.heldUntilPaid":
    "Les services impayés attendent : la consultation et le prélèvement commencent une fois payés.",
  "billing.bill.charges": "Prestations",
  "billing.bill.item": "Prestation",
  "billing.bill.payer": "Payé par",
  "billing.bill.status": "Statut",
  "billing.bill.amount": "Montant",
  "billing.bill.priceMissing":
    "Aucun prix défini : facturé à 0. Définissez le prix dans la liste des prix.",
  "billing.bill.payments": "Paiements",
  "billing.bill.refunds": "Remboursements",
  "billing.bill.refundBy": "Approuvé par {approver}, versé par {cashier}",
  "billing.totals.charged": "Facturé",
  "billing.totals.paid": "Payé",
  "billing.totals.onAccount": "Sur compte",
  "billing.totals.due": "À payer",
  "billing.pay.button": "Encaisser ({amount})",
  "billing.pay.title": "Encaisser un paiement",
  "billing.pay.charges": "Ce qui est payé",
  "billing.pay.total": "Total",
  "billing.pay.method": "Mode de paiement",
  "billing.pay.tendered": "Espèces reçues",
  "billing.pay.change": "Monnaie à rendre : {amount}",
  "billing.pay.mobileReference": "Code de transaction mobile money",
  "billing.pay.cardReference": "Numéro du ticket carte",
  "billing.pay.submit": "Encaisser {amount}",
  "billing.notice.paid": "Paiement reçu. Reçu {receipt}.",
  "billing.receipt.title": "Reçu",
  "billing.receipt.total": "Total payé",
  "billing.receipt.change": "Monnaie rendue",
  "billing.receipt.servedBy": "Servi par {name}. Merci.",
  "billing.receipt.view": "Reçu",
  "billing.receipt.print": "Imprimer le reçu",
  "billing.action.reason": "Motif",
  "billing.action.reasonHint":
    "Au moins 10 caractères. Enregistré dans le journal d'audit.",
  "billing.action.waive.title": "Exonérer cette prestation ?",
  "billing.action.waive.message":
    "{item} ({amount}) pour {visitNumber} sera passé en perte. Le patient ne le paiera pas.",
  "billing.action.waive.button": "Exonérer",
  "billing.action.waive.done": "Prestation exonérée.",
  "billing.action.approveRefund.title": "Approuver ce remboursement ?",
  "billing.action.approveRefund.message":
    "{item} ({amount}) pour {visitNumber} a été payé puis annulé. Un caissier remboursera le patient.",
  "billing.action.approveRefund.button": "Approuver le remboursement",
  "billing.action.approveRefund.done":
    "Remboursement approuvé. Un caissier peut maintenant le verser.",
  "billing.action.payRefund.title": "Verser le remboursement",
  "billing.action.payRefund.message":
    "Rendre {amount} au patient pour {item} ({visitNumber}).",
  "billing.action.payRefund.button": "Verser le remboursement",
  "billing.action.payRefund.reference": "Référence de la transaction",
  "billing.action.payRefund.done": "Remboursement versé.",
  "billing.prices.title": "Liste des prix",
  "billing.prices.description":
    "Les nouveaux prix ne s'appliquent qu'aux nouvelles prestations ; celles déjà facturées gardent leur prix.",
  "billing.prices.readOnly":
    "Les prix pratiqués par votre établissement. La direction les modifie.",
  "billing.prices.search": "Rechercher une prestation",
  "billing.prices.kind.service": "Services",
  "billing.prices.kind.lab": "Examens de laboratoire",
  "billing.prices.price": "Prix",
  "billing.prices.save": "Enregistrer",
  "billing.prices.noPrice": "Sans prix",
  "billing.prices.free": "Gratuit",
  "billing.prices.missing":
    "{count} prestation(s) sans prix sont facturées à 0. Définissez leur prix.",
  "billing.prices.changedBy": "Défini par {name}, le {date}",
  "billing.rule.price": "Saisissez un nombre entier de 0 (gratuit) à {max}.",
  "billing.rule.amount": "Saisissez un montant entier, 0 ou plus.",
  "billing.rule.noCharges": "Choisissez au moins une prestation.",
  "billing.rule.method": "Choisissez le mode de paiement.",
  "billing.rule.tendered": "Les espèces reçues doivent couvrir le total.",
  "billing.rule.reference":
    "Saisissez la référence de la transaction (4 à 30 lettres ou chiffres).",
  "billing.rule.reason": "Indiquez un motif d'au moins {min} caractères.",
  "billing.error.paymentFirst":
    "Ce service attend le paiement : le patient règle d'abord à la caisse.",
  "billing.error.changedMeanwhile":
    "Quelqu'un a modifié cette facture entre-temps. Rechargez-la et réessayez.",
  "billing.error.chargeNotFound":
    "Cette prestation n'existe pas ou appartient à un autre établissement.",
  "billing.error.visitNotFound":
    "Cette visite n'existe pas ou appartient à un autre établissement.",
  "billing.error.noShift": "Ouvrez d'abord votre session de caisse.",
  "billing.error.shiftOpen": "Vous avez déjà une session ouverte.",
  "billing.error.differenceNote": "Expliquez l'écart (au moins 10 caractères).",
  "billing.error.notUnpaid":
    "Seule une prestation non payée peut être exonérée.",
  "billing.error.notRefundDue":
    "Cette prestation n'a pas de remboursement en attente d'approbation.",
  "billing.error.refundNotApproved":
    "Un superviseur doit d'abord approuver ce remboursement.",
  "billing.error.sameApprover":
    "Vous avez approuvé ce remboursement : une autre personne doit le verser.",
  "billing.error.notEnoughCash":
    "Il n'y a pas assez d'espèces dans votre caisse pour ce remboursement.",
  "billing.error.unknownItem":
    "Cette prestation ne figure pas dans la liste des prix.",
  "billing.error.currency": "Choisissez une devise de la liste.",
  "billing.error.paymentRule":
    "Choisissez quand les patients payant comptant règlent.",
};
