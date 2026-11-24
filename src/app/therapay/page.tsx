import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Contact } from "@/components/Contact";
import { PageHero } from "@/components/PageHero";
import { PanelReveal } from "@/components/PanelReveal";
import { TheraPaySteps } from "@/components/TheraPaySteps";
import { Stories } from "@/components/Stories";
import { CoverCarousel } from "@/components/CoverCarousel";
import { CtaBanner } from "@/components/CtaBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "TheraPay | Dynalimb Technologies",
  description:
    "TheraPay is rehab credit that lowers the upfront cost of prosthetic, orthotic and rehabilitation care, so cost doesn’t decide when your care begins.",
};

export default function TheraPayPage() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <PageHero
          id="therapay-hero-title"
          layout="bottom"
          eyebrow="TheraPay by Dynalimb"
          title="Start your care now. Spread the cost"
          copy="TheraPay is rehab credit that lowers the upfront cost of prosthetic, orthotic and rehabilitation care, so cost doesn’t decide when your care begins."
          image="/assets/therapayHero.webp"
          imagePosition="center 40%"
          actions={[
            // Opens the contact form on the patient tab, where "TheraPay financing" is an option
            { label: "Check My Eligibility", contact: "patient" },
            { label: "Talk to our Team", contact: "patient", variant: "outline" },
          ]}
        />
        <PanelReveal
          id="the-problem"
          eyebrow="The problem"
          title="Good care shouldn’t wait for a full payment"
          copy="Imported components, repeated travel and ongoing rehabilitation add up, and for many families the cost arrives all at once. TheraPay spreads it out."
          image="/assets/therapayImg2.webp"
          alt="A doctor in blue gloves holding a pill bottle and a stack of banknotes"
        />
        <TheraPaySteps />
        <CoverCarousel />
        <CtaBanner
          id="apply"
          title="Quality care is within reach"
          copy="We partner with hospitals, rehabilitation centers, manufacturers and researchers working to expand access to mobility across Africa."
          // Patient tab of the contact form, which has a "TheraPay financing" option
          action={{ label: "Apply for TheraPay", contact: "patient" }}
        />
        <Stories />
        {/* Contact renders the ContactDrawer that the hero buttons and the header open */}
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
