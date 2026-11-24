import type { Metadata } from "next";
import { AboutHero } from "@/components/AboutHero";
import { MissionVision } from "@/components/MissionVision";
import { Services } from "@/components/Services";
import { SocketProcess } from "@/components/SocketProcess";
import { Impact } from "@/components/Impact";
import { Founders } from "@/components/Founders";
import { Press } from "@/components/Press";
import { Stories } from "@/components/Stories";
import { Partners } from "@/components/Partners";
import { Contact } from "@/components/Contact";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "About us | Dynalimb Technologies",
  description:
    "Dynalimb Technologies designs and produces 3D-driven prosthetic and orthotic devices, making assistive care reachable across Nigeria and Africa.",
};

export default function AboutPage() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <AboutHero />
        <MissionVision />
        <Services />
        <SocketProcess />
        <Impact />
        <Founders />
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
