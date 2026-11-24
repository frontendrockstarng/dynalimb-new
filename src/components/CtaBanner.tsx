"use client";

import Image from "next/image";
import { openContact, type ContactTab } from "@/lib/contactOptions";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

type CtaBannerProps = {
  id: string;
  eyebrow?: string;
  title: string;
  copy: string;
  /** Button label; the button opens the contact drawer on `contact` */
  action: { label: string; contact: ContactTab };
  image?: string;
};

/**
 * Closing call to action: full-bleed photo fading to near-black, centred
 * copy and a button that opens the contact drawer. Used on DynaX
 * ("Bring DynaX to your clinic") and TheraPay ("Quality care is within reach").
 */
export function CtaBanner({ id, eyebrow, title, copy, action, image = "/assets/useDynax.webp" }: CtaBannerProps) {
  const titleId = `${id}-title`;
  return (
    <section className="dx-cta" id={id} aria-labelledby={titleId}>
      <div className="dx-cta__media" aria-hidden="true">
        <Image src={image} alt="" fill sizes="100vw" quality={85} className="dx-cta__image" />
      </div>
      <div className="dx-cta__overlay" aria-hidden="true" />

      <div className="container dx-cta__inner">
        {eyebrow && <BlurText as="p" className="dx-cta__eyebrow" text={eyebrow} stagger={0.02} />}
        <BlurText as="h2" id={titleId} className="dx-cta__title" text={title} delay={0.1} />
        <BlurText as="p" className="dx-cta__copy" text={copy} delay={0.25} stagger={0.006} />
        <Reveal
          as="button"
          type="button"
          className="btn btn--primary btn--lg dx-cta__btn"
          onClick={() => openContact(action.contact)}
          delay={0.4}
        >
          {action.label}
        </Reveal>
      </div>
    </section>
  );
}
