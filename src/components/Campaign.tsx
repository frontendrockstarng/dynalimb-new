"use client";

import Image from "next/image";
import { useSyncExternalStore, type ReactNode } from "react";
import { CAMPAIGN, openGive } from "@/lib/campaign";
import { CAMPAIGN_SPONSORSHIP, REFER_A_CHILD, openContact } from "@/lib/contactOptions";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

/* =========================================================================
   Christmas campaign sections for /donate (content from the website design).
   ========================================================================= */

type CampaignActionKind = "donate" | "sponsor" | "refer";

/**
 * A campaign call to action.
 *  - donate:  the bank details modal (GiveModal)
 *  - sponsor: partner form with "Christmas campaign sponsorship" selected
 *  - refer:   patient form with "Refer a child" selected
 */
export function CampaignAction({
  kind,
  className = "btn btn--primary btn--lg",
  delay = 0,
  children,
}: {
  kind: CampaignActionKind;
  className?: string;
  delay?: number;
  children: ReactNode;
}) {
  const onClick = () => {
    if (kind === "donate") openGive();
    else if (kind === "sponsor") openContact("partner", { interest: CAMPAIGN_SPONSORSHIP });
    else openContact("patient", { service: REFER_A_CHILD });
  };
  return (
    <Reveal as="button" type="button" className={className} onClick={onClick} aria-haspopup="dialog" delay={delay}>
      {children}
    </Reveal>
  );
}

function SectionHead({ id, eyebrow, title, copy, light }: { id: string; eyebrow: string; title: string; copy?: string; light?: boolean }) {
  return (
    <header className={`cmp-head${light ? " cmp-head--light" : ""}`}>
      <BlurText as="p" className="cmp-head__eyebrow" text={eyebrow} stagger={0.02} />
      <BlurText as="h2" id={id} className="cmp-head__title" text={title} delay={0.1} />
      {copy && <BlurText as="p" className="cmp-head__copy" text={copy} delay={0.25} stagger={0.005} />}
    </header>
  );
}

/* -------------------------------------------------------------------------
   Why this matters + campaign progress
   ------------------------------------------------------------------------- */
const noSubscribe = () => () => {};

/** Days until the campaign ends; null on the server so hydration matches. */
function useDaysLeft(endDate: string | null) {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      if (!endDate) return null;
      const end = new Date(`${endDate}T23:59:59`).getTime();
      return Math.max(0, Math.ceil((end - Date.now()) / 86_400_000));
    },
    () => null,
  );
}

export function CampaignWhy() {
  const { goalChildren, fundedChildren, raisedLabel, endDate } = CAMPAIGN;
  const daysLeft = useDaysLeft(endDate);
  const hasProgress = fundedChildren !== null;
  const pct = hasProgress ? Math.min(100, (fundedChildren / goalChildren) * 100) : 0;
  const facts = [
    hasProgress && `${fundedChildren} of ${goalChildren} children funded`,
    raisedLabel,
    daysLeft !== null && `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`,
  ].filter(Boolean) as string[];

  return (
    <section className="cmp-why" id="why-this-matters" aria-labelledby="why-title">
      <div className="container cmp-why__inner">
        <div className="cmp-why__text">
          <SectionHead
            id="why-title"
            eyebrow="Why this matters"
            title="Every child deserves to explore, learn, play and belong"
            copy="Yet the cost of a prosthetic limb, and the clinical care needed to use it well, puts that out of reach for many families. This campaign removes that barrier for 10 of them."
          />

        <Reveal as="aside" className="cmp-progress reveal--up" aria-labelledby="progress-title" delay={0.2}>
          <p id="progress-title" className="cmp-progress__eyebrow">
            Campaign progress
          </p>
          {hasProgress ? (
            <div
              className="cmp-progress__bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={goalChildren}
              aria-valuenow={fundedChildren}
              aria-label="Children funded"
            >
              <span style={{ width: `${pct}%` }} />
            </div>
          ) : (
            <p className="cmp-progress__goal">
              <span className="cmp-progress__num">{goalChildren}</span> children to fund this Christmas
            </p>
          )}
          {facts.length > 0 ? (
            <p className="cmp-progress__facts">{facts.join(" · ")}</p>
          ) : (
            <p className="cmp-progress__facts">We’ll share verified progress here as each child is funded.</p>
          )}
          <CampaignAction kind="donate" className="btn btn--outline-dark btn--lg cmp-progress__btn">
            Donate now
          </CampaignAction>
        </Reveal>
        </div>

        <div className="cmp-why__collage">
          {CHILDREN.map((c, i) => (
            <Reveal key={c.src} className={`cmp-why__photo cmp-why__photo--${i + 1} reveal--up`} delay={0.1 + i * 0.15}>
              <Image src={c.src} alt={c.alt} fill quality={90} sizes="(width < 900px) 45vw, 22vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const CHILDREN = [
  { src: "/assets/christmas/childrenGive3.webp", alt: "A smiling young girl looking up at the camera" },
  { src: "/assets/christmas/childrenGive2.webp", alt: "A boy sitting on a bench outdoors" },
  { src: "/assets/christmas/childrenGive1.webp", alt: "A young girl covering her face with her hands" },
];

/* -------------------------------------------------------------------------
   What your support makes possible
   ------------------------------------------------------------------------- */
const icon = (d: ReactNode) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const RECEIVES = [
  {
    title: "A limb made for them",
    text: "A personalised prosthetic designed around their clinical and mobility needs.",
    icon: icon(
      <>
        <path d="M12 3h8v9l-1.5 3h-5L12 12z" />
        <path d="M14.5 15v9M17.5 15v9" />
        <path d="M13 24h9.5a2.5 2.5 0 0 1 2.5 2.5V28H13z" />
      </>,
    ),
  },
  {
    title: "A proper assessment",
    text: "A clinical evaluation to find the right solution.",
    icon: icon(
      <>
        <rect x="7" y="5" width="18" height="23" rx="3" />
        <path d="M12 5V3.5h8V5M11.5 13.5h9M11.5 18h9M11.5 22.5h5" />
      </>,
    ),
  },
  {
    title: "Fitting and rehabilitation",
    text: "The support to adapt to their limb and use it with confidence.",
    icon: icon(
      <>
        <circle cx="17" cy="5.5" r="2.5" />
        <path d="M15 11l-3.5 5 4 2.5-2 8.5M15 11l4 3 4 .5M17.5 18.5l3.5 3.5-1.5 6" />
      </>,
    ),
  },
  {
    title: "Follow-up care",
    text: "Continued clinical support as part of their care plan.",
    icon: icon(
      <>
        <rect x="4.5" y="7" width="23" height="20" rx="3" />
        <path d="M4.5 13h23M10.5 4.5v5M21.5 4.5v5" />
        <path d="M16 23.5s-4-2.4-4-5a2 2 0 0 1 4-.6 2 2 0 0 1 4 .6c0 2.6-4 5-4 5z" />
      </>,
    ),
  },
];

export function CampaignSupport() {
  return (
    <section className="cmp-support" id="what-your-support-makes-possible" aria-labelledby="support-title">
      <div className="container">
        <SectionHead id="support-title" eyebrow="What your support makes possible" title="Every child receives" />
        <ul className="cmp-support__grid">
          {RECEIVES.map((r, i) => (
            <Reveal as="li" key={r.title} className="cmp-support__card reveal--up" delay={i * 0.12}>
              <span className="cmp-support__icon">{r.icon}</span>
              <h3 className="cmp-support__title">{r.title}</h3>
              <p className="cmp-support__text">{r.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   How you can make a difference
   ------------------------------------------------------------------------- */
const WAYS: { kind: CampaignActionKind; title: string; text: string; cta: string; tone: string }[] = [
  {
    kind: "donate",
    title: "Donate",
    text: "Every contribution brings us closer to ten. Give what you can, large or small.",
    cta: "Donate now",
    tone: "teal",
  },
  {
    kind: "sponsor",
    title: "Become a corporate sponsor",
    text: "Corporate sponsorship, CSR funding, employee-giving programmes or in-kind support. Let’s create impact you can measure.",
    cta: "Become a corporate sponsor",
    tone: "blue",
  },
  {
    kind: "refer",
    title: "Refer a child",
    text: "Know a family who could benefit? Share the campaign, or refer them through our application process.",
    cta: "Refer a child",
    tone: "lilac",
  },
];

export function CampaignWays() {
  return (
    <section className="cmp-ways" id="ways-to-give" aria-labelledby="ways-title">
      <div className="container">
        <SectionHead
          id="ways-title"
          eyebrow="How you can make a difference"
          title="There is more than one way to support this campaign"
        />
        <ol className="cmp-ways__grid">
          {WAYS.map((w, i) => (
            <Reveal as="li" key={w.kind} className={`cmp-way cmp-way--${w.tone} reveal--up`} delay={i * 0.12}>
              <span className="cmp-way__num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="cmp-way__title">{w.title}</h3>
              <p className="cmp-way__text">{w.text}</p>
              <CampaignAction kind={w.kind} className="btn btn--outline-dark cmp-way__btn" delay={0.2 + i * 0.12}>
                {w.cta}
              </CampaignAction>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   How beneficiaries will be selected
   ------------------------------------------------------------------------- */
const SELECTION = [
  {
    title: "Apply or refer",
    text: "Parents, guardians, hospitals, rehabilitation centres and NGOs can refer eligible children.",
  },
  { title: "Screening", text: "We review age, financial need, location and eligibility." },
  { title: "Clinical assessment", text: "Our prosthetics team confirms suitability and the care plan." },
  { title: "Selection", text: "A panel reviews eligible applications against documented criteria." },
  { title: "Care and follow-up", text: "Selected children receive their agreed care and follow-up." },
];

export function CampaignSelection() {
  return (
    <section className="cmp-select" id="how-beneficiaries-are-selected" aria-labelledby="select-title">
      <div className="container">
        <SectionHead
          id="select-title"
          eyebrow="How beneficiaries will be selected"
          title="Support that reaches the children it’s designed for"
          light
        />
        <ol className="cmp-select__grid">
          {SELECTION.map((s, i) => (
            <Reveal as="li" key={s.title} className="cmp-select__step reveal--up" delay={i * 0.1}>
              <span className="cmp-select__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="cmp-select__title">{s.title}</h3>
              <p className="cmp-select__text">{s.text}</p>
            </Reveal>
          ))}
        </ol>
        <BlurText
          as="p"
          className="cmp-select__note"
          text="Clinical suitability will be confirmed before a child is selected for the programme."
          delay={0.3}
          stagger={0.004}
        />
        <div className="cmp-select__cta">
          <CampaignAction kind="refer" className="btn btn--primary btn--lg" delay={0.4}>
            Refer a child
          </CampaignAction>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   Transparency
   ------------------------------------------------------------------------- */
export function CampaignTransparency() {
  return (
    <section className="cmp-trust" id="transparency" aria-labelledby="trust-title">
      <div className="container cmp-trust__inner">
        <div className="cmp-trust__text">
          <SectionHead id="trust-title" eyebrow="Transparency" title="Your giving deserves transparency" />
          <BlurText
            as="p"
            className="cmp-trust__copy"
            text="Giving takes trust, and we take that seriously. Dynalimb is committed to responsible fundraising, clear financial reporting and clinical oversight at every stage."
            delay={0.25}
            stagger={0.004}
          />
          <BlurText
            as="p"
            className="cmp-trust__copy"
            text="We’ll share verified campaign progress, show how funds are used and update you on delivery."
            delay={0.35}
            stagger={0.004}
          />
          <BlurText
            as="p"
            className="cmp-trust__copy cmp-trust__copy--strong"
            text="Every contribution matters. Every contribution is accountable."
            delay={0.45}
            stagger={0.006}
          />
        </div>
        <Reveal className="cmp-trust__media reveal--up" delay={0.2}>
          <Image
            src="/assets/team-banner.webp"
            alt="Two members of the Dynalimb team beside a Dynalimb banner and a 3D printer"
            fill
            quality={90}
            sizes="(width < 768px) 90vw, 40vw"
            style={{ objectPosition: "center 30%" }}
          />
        </Reveal>
      </div>
    </section>
  );
}
