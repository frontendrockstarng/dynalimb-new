import { About } from "@/components/About";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Contact } from "@/components/Contact";
import { Donate } from "@/components/Donate";
import { Hero } from "@/components/Hero";
import { Impact } from "@/components/Impact";
import { Innovation } from "@/components/Innovation";
import { Partners } from "@/components/Partners";
import { Services } from "@/components/Services";
import { Stories } from "@/components/Stories";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TheraPay } from "@/components/TheraPay";

export default function Home() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Services />
        <Innovation />
        {/* TheraPay stays pinned while the next section in this wrapper
            slides over it. Put the following section inside .curtain. */}
        <div className="curtain">
          <TheraPay />
          <Impact />
          <Stories />
        </div>
        <Donate />
        <Partners />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
