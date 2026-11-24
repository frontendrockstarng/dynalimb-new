import { CtaBanner } from "./CtaBanner";

export function DynaxCta() {
  return (
    <CtaBanner
      id="partner"
      eyebrow="Start using DynaX"
      title="Bring DynaX to your clinic"
      copy="We partner with hospitals, rehabilitation centers, manufacturers and researchers working to expand access to mobility across Africa."
      action={{ label: "Partner With Us", contact: "partner" }}
    />
  );
}
