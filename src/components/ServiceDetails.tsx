import { StickySteps, type StickyStep } from "./StickySteps";

/*
 * Images marked STAND-IN aren't the design's photos yet — drop the real ones
 * into /public/assets and update `image` (and `alt`).
 */
const SERVICES: StickyStep[] = [
  {
    label: "01 · Prosthetics & Orthotics",
    title: "Devices made to support everyday life",
    body: "Personalized prosthetic and orthotic devices designed for mobility, stability, comfort and everyday function: prosthetic feet and sockets, AFOs, insoles, splints and seating systems.",
    image: "/assets/service-prosthetics.webp",
    alt: "Two people sitting on the floor wearing prosthetic legs and sneakers",
    position: "center 40%",
  },
  {
    label: "02 · 3D Design & Manufacturing",
    title: "Designed digitally. Made in Nigeria",
    body: "We combine 3D scanning, digital modeling and additive manufacturing with conventional clinical fabrication, so each device is made locally, with greater precision and efficiency.",
    image: "/assets/service-3d.webp", // STAND-IN: design shows a resin printer with printed parts
    alt: "Close-up of a 3D printer nozzle printing a part",
  },
  {
    label: "03 · Clinical Care & Rehabilitation",
    title: "We stay with you every step of the way",
    body: "Prosthetics, orthotics and rehabilitation delivered by trained professionals, with your outcome at the center. From assessment and fitting to rehabilitation and follow-up.",
    image: "/assets/about-fitting.webp", // STAND-IN: design shows two clinicians fitting a patterned AFO
    alt: "A clinician kneeling beside a patient trying a prosthetic leg",
    position: "center 35%",
  },
  {
    label: "04 · Digital Health Technology",
    title: "Digital tools for the people who deliver care",
    body: "Through DynaX, we equip healthcare professionals with digital tools to assess, scan, design and manage prosthetic and orthotic care.",
    image: "/assets/service-digital.jpg", // STAND-IN: design shows a telehealth call on a tablet
    alt: "A typewriter with a page reading “Telehealth”",
    position: "center 55%",
  },
];

/** Services page: the four services, sticky photo on the right. */
export function ServiceDetails() {
  return <StickySteps id="services" label="Our services" steps={SERVICES} />;
}
