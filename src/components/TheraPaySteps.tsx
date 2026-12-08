import { StickySteps, type StickyStep } from "./StickySteps";

/*
 * STAND-IN photos (the design reuses the services photos; swap for
 * TheraPay-specific ones when available).
 */
const STEPS: StickyStep[] = [
  {
    label: "1. Assessment",
    title: "Get assessed",
    body: "Our clinical team assesses you and recommends the right care.",
    image: "/assets/service-prosthetics.webp",
    alt: "Two people sitting on the floor wearing prosthetic legs and sneakers",
    position: "center 40%",
  },
  {
    label: "2. Financing",
    title: "See your cost",
    body: "You receive a clear care plan and price.",
    image: "/assets/clinician-design.webp",
    alt: "A Dynalimb clinician reviewing a device design on a laptop",
    position: "center 35%",
  },
  {
    label: "3. Application",
    title: "Apply",
    body: "Apply for TheraPay and submit your application.",
    image: "/assets/about-fitting.webp",
    alt: "A clinician kneeling beside a patient trying a prosthetic leg",
    position: "center 35%",
  },
  {
    label: "4. Care",
    title: "Start care",
    body: "Begin your care now and repay over time.",
    // TODO: link to the TheraPay terms page once it exists
    note: "Terms and conditions apply",
    image: "/assets/service-rehab.webp",
    alt: "A physiotherapist stretching a patient’s prosthetic leg",
    position: "center 30%",
  },
];

/** TheraPay page: how it works, sticky photo on the right. */
export function TheraPaySteps() {
  return (
    <StickySteps
      id="how-it-works"
      className="svc--steps"
      head={{ eyebrow: "How it works", title: "Four steps to start your care" }}
      steps={STEPS}
    />
  );
}
