import { PanelReveal } from "./PanelReveal";

export function DynaxIntro() {
  return (
    <PanelReveal
      id="explore"
      eyebrow="From scan to step"
      title="Care is fragmented. DynaX connects it"
      copy="Records, design, fabrication, rehabilitation and follow-up often live in disconnected workflows. DynaX brings them into one digital care stack, so clinicians spend less time on admin and patients get care that follows them."
      // STAND-IN: replace with the laptop photo from the design once it's in /public/assets
      image="/assets/dynaxHero.webp"
      alt="A clinician designing a prosthetic device in DynaX on a desktop computer"
    />
  );
}
