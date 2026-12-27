import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import { facilitySettingsMock } from "./facilitySettingsMock";

/*
  Server calls for the facility's own settings (Settings → Facility profile).
  The server knows the facility from the sign-in token.
*/

/** Saves the logo, a small PNG/JPEG/WebP as a data URL. "" removes it. */
async function updateLogo(logoUrl: string): Promise<void> {
  if (USE_MOCK_API) return facilitySettingsMock.updateLogo(logoUrl);
  return apiRequest<void>("/facility/logo", {
    method: "PUT",
    body: { logoUrl },
  });
}

/** Laboratory: may the person who entered results verify them too? */
async function updateLabSettings(
  allowSelfVerification: boolean,
): Promise<void> {
  if (USE_MOCK_API) {
    return facilitySettingsMock.updateLabSettings(allowSelfVerification);
  }
  return apiRequest<void>("/facility/laboratory-settings", {
    method: "PUT",
    body: { allowSelfVerification },
  });
}

export const facilitySettingsApi = { updateLogo, updateLabSettings };
