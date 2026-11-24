"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";
import { openContact } from "@/lib/contactOptions";

const NAV = [
  { label: "Home", href: "/", path: "/" },
  { label: "About", href: "/about", path: "/about" },
  { label: "What we do", href: "/services", path: "/services" },
];

const TECHNOLOGY = [
  { label: "DynaX", href: "/dynax", path: "/dynax" },
  { label: "TheraPay", href: "/therapay", path: "/therapay" },
];

function Chevron() {
  return (
    <svg className="nav__chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [techOpen, setTechOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Add a soft shadow once the sticky header is floating over content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on Escape and lock page scroll while it's open.
  // The panel is pinned just below the header wherever it currently sits.
  useEffect(() => {
    if (!menuOpen) return;
    const header = headerRef.current;
    if (header) {
      header.style.setProperty("--nav-top", `${header.getBoundingClientRect().bottom}px`);
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const close = () => {
    setMenuOpen(false);
    setTechOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="site-header"
      data-menu-open={menuOpen || undefined}
      data-scrolled={scrolled || undefined}
    >
      <div className="container site-header__inner">
        <Reveal instant
          as={Link}
          href="/"
          className="site-header__logo"
          aria-label="Dynalimb Technologies home"
        >
          <Image
            src="/assets/logo-1.png"
            alt=""
            width={920}
            height={268}
            priority
            sizes="(width <= 480px) 92px, 108px"
          />
        </Reveal>

        <nav className="nav" aria-label="Main" id="site-nav">
          <ul className="nav__list">
            {NAV.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="nav__link"
                  aria-current={"path" in item && item.path === pathname ? "page" : undefined}
                  onClick={close}
                >
                  <BlurText instant text={item.label} stagger={0.02} />
                </Link>
              </li>
            ))}
            <li className="nav__dropdown" data-open={techOpen || undefined}>
              <button
                type="button"
                className="nav__link nav__trigger"
                // Highlight "Technology" while on one of its pages
                data-current={TECHNOLOGY.some((t) => "path" in t && t.path === pathname) || undefined}
                aria-expanded={techOpen}
                aria-controls="tech-menu"
                onClick={() => setTechOpen((o) => !o)}
              >
                <BlurText instant text="Technology" stagger={0.02} />
                <Reveal instant as="span" className="nav__chevron-wrap" delay={0.35}>
                  <Chevron />
                </Reveal>
              </button>
              <ul className="nav__submenu" id="tech-menu">
                {TECHNOLOGY.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="nav__sublink"
                      aria-current={"path" in item && item.path === pathname ? "page" : undefined}
                      onClick={close}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          </ul>

          {/* CTAs repeated inside the panel for small screens */}
          <div className="nav__ctas">
            <Link href="/#donate" className="btn btn--primary" onClick={close}>
              Support a child
            </Link>
            <a
              href="#contact"
              className="btn btn--outline-dark"
              onClick={(e) => {
                e.preventDefault();
                close();
                openContact("patient");
              }}
            >
              Contact
            </a>
          </div>
        </nav>

        <div className="site-header__actions">
          <Reveal instant as="a" href="/#donate" className="btn btn--primary site-header__support" delay={0.1}>
            <BlurText instant text="Support a child" delay={0.3} stagger={0.015} />
          </Reveal>
          <Reveal instant
            as="a"
            href="#contact"
            className="btn btn--outline-dark site-header__contact"
            delay={0.2}
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              openContact("patient");
            }}
          >
            <BlurText instant text="Contact" delay={0.4} stagger={0.015} />
          </Reveal>
          <Reveal instant
            as="button"
            delay={0.25}
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
          </Reveal>
        </div>
      </div>
    </header>
  );
}
