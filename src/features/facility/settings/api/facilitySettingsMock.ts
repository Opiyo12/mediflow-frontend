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

export const facilitySettingsMock = { updateLogo };
