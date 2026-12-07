"use client";

import Image from "next/image";
import Link from "next/link";
import { openContact } from "@/lib/contactOptions";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

const COMPANY = [
  { label: "About", href: "/about" },
  { label: "What we do", href: "/services" },
  { label: "DynaX", href: "/dynax" },
  { label: "TheraPay", href: "/therapay" },
  { label: "Give", href: "/donate" },
];

const ADDRESS = "9 Odogbolu St, off shyllon bustop, palmgrove, Lagos 102215, Lagos";
const PHONE = "+2347017207456";
const EMAIL = "dynalimb@gmail.com";

const SOCIALS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/dynalimb-technologies/",
    icon: (
      <path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3.2 7.2V18h2.5v-7.8H7.2Zm1.25-3.9a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9ZM11.4 10.2V18h2.5v-4.1c0-1.1.2-2.1 1.55-2.1 1.32 0 1.35 1.24 1.35 2.17V18h2.5v-4.52c0-2.2-.47-3.9-3.05-3.9-1.24 0-2.07.68-2.4 1.32h-.03v-1.1H11.4Z" />
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/dynalimb/",
    icon: (
      <path
        fillRule="evenodd"
        d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm0 1.8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8a3.2 3.2 0 0 0 3.2-3.2V8A3.2 3.2 0 0 0 16 4.8H8Zm4 3.2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm0 1.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm4.6-2.9a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"
      />
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/dynalimb.prostheticsorthotics/",
    icon: (
      <path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-4.6v-6.6h2.2l.35-2.6H15.4V10.2c0-.75.22-1.27 1.3-1.27h1.38V6.6c-.24-.03-1.06-.1-2-.1-1.98 0-3.33 1.2-3.33 3.42v1.88H10.5v2.6h2.25V21H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
    ),
  },
];

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="site-footer__icon">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <Reveal as={Link} href="/" className="site-footer__logo" aria-label="Dynalimb Technologies home">
            <Image src="/assets/logo-1.png" alt="" width={920} height={268} quality={90} sizes="200px" />
          </Reveal>
          <div className="site-footer__ctas">
            <Reveal
              as="button"
              type="button"
              className="btn btn--primary btn--lg"
              delay={0.1}
              aria-haspopup="dialog"
              onClick={() => openContact("patient")}
            >
              <BlurText text="I need your services" delay={0.2} stagger={0.015} />
            </Reveal>
            <Reveal
              as="button"
              type="button"
              className="btn btn--outline-dark btn--lg site-footer__specialist"
              delay={0.2}
              aria-haspopup="dialog"
              onClick={() => openContact("partner")}
            >
              <BlurText text="I’m a specialist" delay={0.3} stagger={0.015} />
            </Reveal>
          </div>
        </div>

        <Reveal className="site-footer__card reveal--up" delay={0.1}>
          <nav className="site-footer__col site-footer__company" aria-labelledby="footer-company">
            <BlurText as="h2" id="footer-company" className="site-footer__heading" text="Company" />
            <ul className="site-footer__links">
              {COMPANY.map((l, i) => (
                <li key={l.label}>
                  <Link href={l.href} className="site-footer__link">
                    <BlurText text={l.label} delay={0.1 + i * 0.06} stagger={0.02} />
                  </Link>
                </li>
              ))}
            </ul>
            <Reveal as="a" href="/donate" className="btn btn--primary site-footer__donate" delay={0.35}>
              <BlurText text="Donate now" delay={0.45} stagger={0.02} />
            </Reveal>
          </nav>

          <div className="site-footer__col site-footer__contact">
            <BlurText as="h2" className="site-footer__heading" text="Contact" delay={0.1} />
            <address className="site-footer__address">
              <a
                className="site-footer__item"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {icon("M5 21V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V21M15 9h3.5A1.5 1.5 0 0 1 20 10.5V21M3 21h18M8.5 7h1M8.5 10.5h1M8.5 14h1M11 7h.5M11 10.5h.5M11 14h.5M9 21v-3h2v3")}
                <BlurText text="9 Odogbolu St, off shyllon bustop, palmgrove, Lagos 102215, Lagos" delay={0.15} stagger={0.005} />
              </a>
              <a className="site-footer__item" href={`tel:${PHONE}`}>
                {icon("M8.6 3.5 6.3 3.2A2 2 0 0 0 4 5.1 15 15 0 0 0 18.9 20a2 2 0 0 0 1.9-2.3l-.3-2.3a1.5 1.5 0 0 0-1.2-1.3l-2.6-.5a1.5 1.5 0 0 0-1.4.5l-1 1.1a11.5 11.5 0 0 1-4.9-4.9l1.1-1a1.5 1.5 0 0 0 .5-1.4l-.5-2.6A1.5 1.5 0 0 0 8.6 3.5Z")}
                <BlurText text={PHONE} delay={0.2} stagger={0.01} />
              </a>
              <a className="site-footer__item" href={`mailto:${EMAIL}`}>
                {icon("M4 5.5h16A1.5 1.5 0 0 1 21.5 7v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 17V7A1.5 1.5 0 0 1 4 5.5Zm-1 1.2 9 6.3 9-6.3")}
                <BlurText text={EMAIL} delay={0.25} stagger={0.01} />
              </a>
            </address>
            <ul className="site-footer__socials">
              {SOCIALS.map((s, i) => (
                <li key={s.name}>
                  <Reveal
                    as="a"
                    href={s.href}
                    className="site-footer__social"
                    aria-label={`Dynalimb on ${s.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    delay={0.3 + i * 0.08}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                      {s.icon}
                    </svg>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

          <Reveal className="site-footer__photo" delay={0.2}>
            <Image
              src="/assets/footer-team.webp"
              alt="A doctor and a nurse from the Dynalimb care team"
              fill
              quality={90}
              sizes="(width < 768px) 100vw, 40vw"
              style={{ objectPosition: "center 30%" }}
            />
          </Reveal>

          <p className="site-footer__copy">
            © 2026 Dynalimb by <strong>Altrexis</strong>. All rights reserved.
          </p>
        </Reveal>

        {/* Oversized wordmark that fades into the gradient */}
        <Reveal className="site-footer__word reveal--up" delay={0.15} aria-hidden="true">
          <svg viewBox="0 0 1000 140" preserveAspectRatio="xMidYMid meet">
            <defs>
              {/* Mapped to the letters' cap height (y 0 → baseline 138): solid at the
                  top, fully transparent before the bottom so the letters dissolve */}
              <linearGradient id="footer-word-fill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="138">
                <stop offset="0" stopColor="#24343a" stopOpacity="1" />
                <stop offset="0.35" stopColor="#2c4249" stopOpacity="0.9" />
                <stop offset="0.65" stopColor="#3f5c67" stopOpacity="0.45" />
                <stop offset="0.92" stopColor="#547d8b" stopOpacity="0" />
                <stop offset="1" stopColor="#547d8b" stopOpacity="0" />
              </linearGradient>
            </defs>
            <text x="0" y="138" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#footer-word-fill)">
              DYNALIMB
            </text>
          </svg>
        </Reveal>
      </div>
    </footer>
  );
}
