/**
 * Single source of truth for primary navigation. Shared by the desktop nav and the
 * mobile sheet so both stay in sync (no duplicated link lists drifting apart).
 * Labels are i18n keys under the `nav` namespace.
 */
export type NavLabelKey =
  | "masterPlan"
  | "clusters"
  | "facilities"
  | "location"
  | "insights"
  | "faq"
  | "compare";

export interface NavItem {
  href: string;
  labelKey: NavLabelKey;
}

/** Primary links shown in the header (desktop) and the mobile sheet. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/master-plan", labelKey: "masterPlan" },
  { href: "/clusters", labelKey: "clusters" },
  { href: "/facilities", labelKey: "facilities" },
  { href: "/location", labelKey: "location" },
  { href: "/insights", labelKey: "insights" },
];

/** Secondary links (shown in the mobile sheet, also present in the footer). */
export const SECONDARY_NAV: NavItem[] = [
  { href: "/compare", labelKey: "compare" },
  { href: "/faq", labelKey: "faq" },
];
