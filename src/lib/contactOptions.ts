/** Dropdown options shared by the contact drawer and /api/contact. */
export const PATIENT_SERVICES = [
  "Prosthetic device",
  "Orthotic device",
  "Clinical assessment",
  "Rehabilitation support",
  "TheraPay financing",
  "Something else",
];

export const PARTNER_INTERESTS = [
  "Expanding access to care",
  "Adopting our technology",
  "Supporting communities",
  "Research or clinical collaboration",
  "Something else",
];

export type ContactTab = "patient" | "partner";

/** Opens the contact drawer from anywhere (e.g. the header's Contact button). */
export const CONTACT_EVENT = "dynalimb:contact";
export function openContact(tab: ContactTab = "patient") {
  window.dispatchEvent(new CustomEvent<ContactTab>(CONTACT_EVENT, { detail: tab }));
}
