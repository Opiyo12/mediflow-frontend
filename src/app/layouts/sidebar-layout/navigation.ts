import type { LucideIcon } from "lucide-react";
import type { TranslationKey } from "@/i18n";

/*
  The shape of a sidebar menu.
  Each layout (SuperAdminLayout, FacilityLayout) defines its own menu with these types.

  Labels are translation keys (e.g. "nav.dashboard"), shown in the chosen language.

  An item is either:
    - a link:  { label, to, icon }
    - a group: { label, icon, children: [...] }  -> opens and closes with a chevron ▾
*/

export interface NavChild {
  label: TranslationKey;
  to: string;
}

export interface NavItem {
  label: TranslationKey;
  icon: LucideIcon;
  /** Where the item goes. For a group, leave it out: its children have the links. */
  to?: string;
  /** true = highlight only on this exact URL. Use it for home pages like "/platform". */
  end?: boolean;
  /** Sub-items shown under the item when it is opened. */
  children?: NavChild[];
}

export interface NavGroup {
  label: TranslationKey;
  items: NavItem[];
}

/** Is the user on this link's page (or a page below it, unless `end`)? */
export function isLinkActive(pathname: string, to: string, end = false) {
  return pathname === to || (!end && pathname.startsWith(`${to}/`));
}

/**
 * The child link that matches the current page best, if any.
 * The longest match wins, so on "/platform/facilities/new"
 * "Register facility" is active, not "All facilities".
 */
export function findActiveChild(pathname: string, children: NavChild[]) {
  return children
    .filter((child) => isLinkActive(pathname, child.to))
    .sort((a, b) => b.to.length - a.to.length)[0];
}
