import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import {
  CampaignSelection,
  CampaignSupport,
  CampaignTransparency,
  CampaignWays,
  CampaignWhy,
} from "@/components/Campaign";
import { Contact } from "@/components/Contact";
import { Impact } from "@/components/Impact";
import { PageHero } from "@/components/PageHero";
import { Partners } from "@/components/Partners";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Stories } from "@/components/Stories";
import { CAMPAIGN_SPONSORSHIP } from "@/lib/contactOptions";

export const metadata: Metadata = {
  title: "Give | The Dynalimb Christmas Campaign",
  description:
    "10 children. 10 prosthetic limbs. 10 new possibilities. This Christmas, help Dynalimb make mobility possible for 10 children.",
};

export default function DonatePage() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <PageHero
          id="donate-hero-title"
          layout="bottom"
          className="hero--donate"
          eyebrow="The Dynalimb Christmas campaign"
          title="10 children. 10 prosthetic limbs. 10 new possibilities"
          copy="This Christmas, help us make mobility possible for 10 children. A prosthetic limb can change how a child moves, plays, learns and belongs, but for many families, the cost puts it out of reach."
          image="/assets/about-child.webp"
          imagePosition="72% center"
          actions={[
            { label: "Donate now", give: true },
            {
              label: "Become a corporate sponsor",
              contact: "partner",
              preset: { interest: CAMPAIGN_SPONSORSHIP },
              variant: "outline",
            },
          ]}
        />
        <CampaignWhy />
        <CampaignSupport />
        <CampaignWays />
        <CampaignSelection />
        <CampaignTransparency />
        {/* From the landing page: proof of impact and the people behind it */}
        <Impact />
        <Stories />
        <Partners />
        {/* Contact renders the ContactDrawer that every campaign button opens */}
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
