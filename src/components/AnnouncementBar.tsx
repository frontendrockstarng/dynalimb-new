import Link from "next/link";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

export function AnnouncementBar() {
  return (
    <div className="announcement">
      <div className="container announcement__inner">
        <BlurText instant
          as="p"
          className="announcement__text"
          text="This Christmas, help us give 10 children a prosthetic limb."
          stagger={0.008}
        />
        <Link href="/#donate" className="announcement__link">
          <BlurText instant text="Give now" delay={0.45} />
          <Reveal instant as="span" className="announcement__arrow-wrap reveal--x" delay={0.6}>
            <svg className="announcement__arrow" viewBox="0 0 28 14" fill="none" aria-hidden="true">
              <path d="M0 7h26m0 0L20 1m6 6-6 6" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </Reveal>
        </Link>
      </div>
    </div>
  );
}
