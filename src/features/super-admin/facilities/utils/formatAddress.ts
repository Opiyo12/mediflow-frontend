import type { FacilityAddress } from "../types";

/** Short location for tables, e.g. "Riverside, Central District". */
export function formatLocation(address: FacilityAddress): string {
  return [address.city, address.region].filter(Boolean).join(", ");
}

/** The full address on one line, e.g. "12 River Road, Riverside, Central District, Uganda". */
export function formatFullAddress(address: FacilityAddress): string {
  return [address.street, address.city, address.region, address.country]
    .filter(Boolean)
    .join(", ");
}
