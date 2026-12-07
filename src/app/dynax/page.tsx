import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Contact } from "@/components/Contact";
import { DynaxIntro } from "@/components/DynaxIntro";
import { DynaxSuite } from "@/components/DynaxSuite";
import { SocketProcess } from "@/components/SocketProcess";
import { Impact } from "@/components/Impact";
import { DynaxCta } from "@/components/DynaxCta";
import { Stories } from "@/components/Stories";
import { Partners } from "@/components/Partners";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "DynaX | Dynalimb Technologies",
  description:
    "DynaX is one connected platform for clinic records, scanning, device design and long-term prosthetic and orthotic care.",
};

export default function DynaXPage() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <PageHero
          id="dynax-hero-title"
          layout="bottom"
          eyebrow="DynaX"
          title="The digital technology behind better assistive care"
          copy="One connected platform for clinic records, scanning, device design and long-term care."
          image="/assets/dynaxHero.webp"
          imagePosition="center 35%"
          actions={[
            { label: "Explore DynaX", href: "https://www.dynax.app" },
            { label: "Talk to our Team", contact: "partner", variant: "outline" },
          ]}
        />
        <DynaxIntro />
        <DynaxSuite />
        <SocketProcess />
        <Impact />
        <DynaxCta />
        <Stories />
        <Partners />
        {/* Contact renders the ContactDrawer that "Talk to our Team" and the header open */}
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
