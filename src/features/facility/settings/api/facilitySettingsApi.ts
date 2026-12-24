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

export const facilitySettingsApi = { updateLogo };
