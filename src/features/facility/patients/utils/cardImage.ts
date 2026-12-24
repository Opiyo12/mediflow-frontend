import { toBlob } from "html-to-image";

/*
  The digital patient card: the card on screen turned into a PNG picture,
  so the patient can keep it on their phone and show it instead of the
  printed card. The QR code scans just as well from a screen.
*/

/** The card on the page, marked with data-patient-card (see PatientCard). */
function findCard(mrn: string): HTMLElement {
  const card = document.querySelector<HTMLElement>(
    `[data-patient-card="${mrn}"]`,
  );
  if (!card) throw new Error("The patient card is not on the page.");
  return card;
}

/** "RGH-00013-patient-card.png" */
function getFileName(mrn: string) {
  return `${mrn}-patient-card.png`;
}

/** The card as a sharp PNG (3× the screen size, good for printing too). */
async function toCardFile(mrn: string): Promise<File> {
  const blob = await toBlob(findCard(mrn), { pixelRatio: 3 });
  if (!blob) throw new Error("The card picture could not be made.");
  return new File([blob], getFileName(mrn), { type: "image/png" });
}

/** Saves the card picture to the computer or tablet ("Downloads"). */
export async function downloadCard(mrn: string): Promise<void> {
  const file = await toCardFile(mrn);
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

/** Can this device share pictures (phones and tablets usually can)? */
export function canShareFiles(): boolean {
  const probe = new File([""], "card.png", { type: "image/png" });
  return Boolean(navigator.canShare?.({ files: [probe] }));
}

/** Opens the device's share sheet (WhatsApp, email, Bluetooth, ...) with the card. */
export async function shareCard(mrn: string, title: string): Promise<void> {
  const file = await toCardFile(mrn);
  try {
    await navigator.share({ files: [file], title });
  } catch (error) {
    // Closing the share sheet without choosing is not an error.
    if (error instanceof DOMException && error.name === "AbortError") return;
    throw error;
  }
}
