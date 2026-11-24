import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Contact } from "@/components/Contact";
import { PageHero } from "@/components/PageHero";
import { ServiceDetails } from "@/components/ServiceDetails";
import { SocketProcess } from "@/components/SocketProcess";
import { WhoWeServe } from "@/components/WhoWeServe";
import { Impact } from "@/components/Impact";
import { Press } from "@/components/Press";
import { Stories } from "@/components/Stories";
import { Partners } from "@/components/Partners";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "What we do | Dynalimb Technologies",
  description:
    "Custom prosthetic and orthotic devices, designed with 3D technology, made in Nigeria and fitted by licensed professionals — from first assessment to long-term care.",
};

export default function ServicesPage() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <PageHero
          id="services-hero-title"
          className="hero--services"
          eyebrow="What we do"
          title="Personalized mobility, from first assessment to long-term care"
          copy="Custom prosthetic and orthotic devices, designed with 3D technology, made in Nigeria and fitted by licensed professionals."
          image="/assets/servicehero.webp"
          // Subject sits right of centre; keep the leg cover in frame on phones
          imagePosition="72% center"
        />
        <ServiceDetails />
        <SocketProcess />
        <WhoWeServe />
        <Impact />
        <Press />
        <Stories />
        <Partners />
        {/* Contact renders the ContactDrawer that the header's Contact button opens */}
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
