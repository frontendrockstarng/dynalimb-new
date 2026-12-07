/** Dropdown options shared by the contact drawer and /api/contact. */
export const REFER_A_CHILD = "Refer a child (Christmas campaign)";
export const CAMPAIGN_SPONSORSHIP = "Christmas campaign sponsorship";

export const PATIENT_SERVICES = [
  "Prosthetic device",
  "Orthotic device",
  "Clinical assessment",
  "Rehabilitation support",
  "TheraPay financing",
  REFER_A_CHILD,
  "Something else",
];

export const PARTNER_INTERESTS = [
  "Expanding access to care",
  "Adopting our technology",
  "Supporting communities",
  "Research or clinical collaboration",
  CAMPAIGN_SPONSORSHIP,
  "Something else",
];

export type ContactTab = "patient" | "partner" | "donate";

/** Field values to fill in when the drawer opens, e.g. a preselected option. */
export type ContactPreset = Record<string, string>;
export type ContactRequest = { tab: ContactTab; preset?: ContactPreset };

/** Opens the contact drawer from anywhere (e.g. the header's Contact button). */
export const CONTACT_EVENT = "dynalimb:contact";
export function openContact(tab: ContactTab = "patient", preset?: ContactPreset) {
  window.dispatchEvent(new CustomEvent<ContactRequest>(CONTACT_EVENT, { detail: { tab, preset } }));
}
