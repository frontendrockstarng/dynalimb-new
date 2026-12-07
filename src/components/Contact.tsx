"use client";

import Image from "next/image";
import { openContact, type ContactTab } from "@/lib/contactOptions";
import { BlurText } from "./BlurText";
import { ContactDrawer } from "./ContactDrawer";
import { GiveModal } from "./GiveModal";
import { Reveal } from "./Reveal";

const CARDS: {
  tab: ContactTab;
  title: string;
  body: string[];
  cta: string;
  btn: string;
  image: string;
  alt: string;
  position: string;
}[] = [
  {
    tab: "patient",
    title: "For Patients",
    body: [
      "Looking for a prosthetic or orthotic device, clinical assessment or rehabilitation support? Tell us what you need and our team will guide you on the next steps.",
    ],
    cta: "Get patient support",
    btn: "btn--primary",
    image: "/assets/about-fitting.webp",
    alt: "A clinician kneeling beside a patient to fit his prosthetic leg",
    position: "center 40%",
  },
  {
    tab: "partner",
    title: "For Hospitals & NGOs",
    body: [
      "Interested in partnering with Dynalimb to expand access to care, adopt our technology or support communities?",
      "Let’s explore how we can work together.",
    ],
    cta: "Partner with us",
    btn: "btn--outline-dark",
    image: "/assets/footer-team.webp",
    alt: "Two healthcare professionals standing back to back",
    position: "center 20%",
  },
];

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <header className="contact__head">
          <div>
            <BlurText as="p" className="contact__eyebrow" text="Contact us" stagger={0.03} />
            <h2 id="contact-title" className="contact__title">
              <BlurText className="contact__title-line" text="Let’s take the next step" delay={0.1} />{" "}
              <BlurText className="contact__title-line" text="together" delay={0.3} />
            </h2>
          </div>
          <BlurText
            as="p"
            className="contact__intro"
            text="Whether you need a mobility solution or represent an organization looking to improve access to assistive healthcare, we’d love to hear from you."
            delay={0.35}
            stagger={0.006}
          />
        </header>

        <div className="contact__grid">
          {CARDS.map((c, i) => (
            <Reveal
              as="article"
              key={c.tab}
              className={`contact-card contact-card--${c.tab} reveal--up`}
              delay={i * 0.15}
            >
              <div className="contact-card__media">
                <Image
                  src={c.image}
                  alt={c.alt}
                  fill
                  quality={90}
                  sizes="(width < 768px) 100vw, 50vw"
                  style={{ objectPosition: c.position }}
                />
              </div>
              <div className="contact-card__body">
                <BlurText as="h3" className="contact-card__title" text={c.title} delay={0.15 + i * 0.1} />
                {c.body.map((p, k) => (
                  <BlurText
                    key={k}
                    as="p"
                    className="contact-card__text"
                    text={p}
                    delay={0.25 + i * 0.1 + k * 0.1}
                    stagger={0.004}
                  />
                ))}
                <Reveal
                  as="button"
                  type="button"
                  className={`btn btn--lg ${c.btn} contact-card__cta`}
                  delay={0.4 + i * 0.1}
                  onClick={() => openContact(c.tab)}
                  aria-haspopup="dialog"
                >
                  <BlurText text={c.cta} delay={0.5 + i * 0.1} stagger={0.015} />
                </Reveal>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <ContactDrawer />
      <GiveModal />
    </section>
  );
}
