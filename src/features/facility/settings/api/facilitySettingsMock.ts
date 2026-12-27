import { recordEvent } from "@/mocks/auditLog";
import { requirePermission } from "@/mocks/callerWorkplace";
import { fakeNetworkDelay, readMockDb, writeMockDb } from "@/mocks/mockDb";

/*
  FAKE version of the facility settings API, used while VITE_USE_MOCK_API=true.
  Only someone whose role has "settings.edit" (the Facility Admin) may change them.
*/

/** About 300 KB of text: far more than a 256 × 256 logo needs. */
const MAX_LOGO_LENGTH = 300_000;

/** Saves the facility's logo. "" removes it. */
async function updateLogo(logoUrl: string): Promise<void> {
  await fakeNetworkDelay(500);
  const database = readMockDb();
  const { facility: caller } = requirePermission(database, "settings.edit");

  const isImage = /^data:image\/(png|jpeg|webp);base64,/.test(logoUrl);
  if (logoUrl !== "" && !isImage) {
    throw new Error("The logo must be a PNG, JPEG or WebP image.");
  }
  if (logoUrl.length > MAX_LOGO_LENGTH) {
    throw new Error("This logo is too big. Choose a smaller image.");
  }

  const facility = database.facilities.find((item) => item.id === caller.id);
  if (!facility) throw new Error("This facility could not be found.");
  facility.logoUrl = logoUrl;

  recordEvent(database, {
    category: "facility",
    action: logoUrl ? "facility.logo_update" : "facility.logo_remove",
    message: logoUrl
      ? `${facility.name}: logo updated`
      : `${facility.name}: logo removed`,
    facilityId: facility.id,
  });
  writeMockDb(database);
}

/**
 * BR-LAB-07: may the person who entered laboratory results verify them too?
 * Off by default (a second person verifies); a small laboratory with one
 * technician can switch it on. The change is audited as a warning.
 */
async function updateLabSettings(
  allowSelfVerification: boolean,
): Promise<void> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const { facility: caller } = requirePermission(database, "settings.edit");
  if (typeof allowSelfVerification !== "boolean") {
    throw new Error("Choose on or off.");
  }
  const facility = database.facilities.find((item) => item.id === caller.id);
  if (!facility) throw new Error("This facility could not be found.");
  facility.labAllowsSelfVerification = allowSelfVerification;

  recordEvent(database, {
    category: "facility",
    action: "facility.lab_self_verification",
    severity: allowSelfVerification ? "warning" : "info",
    message: allowSelfVerification
      ? `${facility.name}: laboratory self-verification switched on`
      : `${facility.name}: laboratory self-verification switched off`,
    facilityId: facility.id,
  });
  writeMockDb(database);
}

export const facilitySettingsMock = { updateLogo, updateLabSettings };
