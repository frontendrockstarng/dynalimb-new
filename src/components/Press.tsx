"use client";

import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";
import { useSnapCarousel } from "./useSnapCarousel";

type Article = {
  title: string;
  /** ISO date (YYYY-MM-DD); shown as e.g. "June 21, 2026" */
  date: string;
  image: string;
  alt: string;
  /** Link to the article. Without it the card renders as a plain (non-link) card. */
  href?: string;
};

/*
 * PLACEHOLDER CONTENT — headlines/dates are the design mock copy and the
 * photos are stand-ins from the existing assets. Replace each entry with the
 * real article (title, date, image, href) before launch.
 */
const ARTICLES: Article[] = [
  {
    title: "Dynalimb wins $40,000 grant from infinity tech ventures",
    date: "2026-06-21",
    image: "/assets/about-fitting.webp",
    alt: "A Dynalimb clinician fitting a prosthetic leg",
  },
  {
    title: "Dynalimb wins $40,000 grant from infinity tech ventures",
    date: "2026-06-21",
    image: "/assets/service-3d.webp",
    alt: "A 3D printer producing a prosthetic part",
  },
  {
    title: "Dynalimb wins $40,000 grant from infinity tech ventures",
    date: "2026-06-21",
    image: "/assets/service-digital.jpg",
    alt: "A typewriter page reading “Telehealth”",
  },
];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function ArticleBody({ article }: { article: Article }) {
  return (
    <>
      <div className="press-card__media">
        <Image src={article.image} alt={article.alt} fill sizes="(width < 768px) 85vw, (width < 1024px) 45vw, 34vw" quality={90} />
      </div>
      <div className="press-card__body">
        <h3 className="press-card__title">{article.title}</h3>
        <time className="press-card__date" dateTime={article.date}>
          {dateFormat.format(new Date(`${article.date}T00:00:00Z`))}
        </time>
      </div>
    </>
  );
}

/**
 * About page: press releases / articles. Heading + arrows on top, a
 * scroll-snap card track below that bleeds off the right edge of the screen.
 */
export function Press() {
  const { trackRef, atStart, atEnd, step } = useSnapCarousel();

  return (
    <section className="press" id="press" aria-labelledby="press-title">
      <div className="container">
        <header className="press__head">
          <div>
            <BlurText as="p" className="press__eyebrow" text="In the news" stagger={0.02} />
            <h2 id="press-title" className="press__title">
              <BlurText className="press__title-line" text="Milestones on the road" delay={0.1} />{" "}
              <BlurText className="press__title-line" text="to accessible care" delay={0.3} />
            </h2>
          </div>

          <div className="press__nav">
            <button
              type="button"
              className="press__arrow"
              onClick={() => step(-1)}
              disabled={atStart}
              aria-label="Previous article"
              aria-controls="press-track"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12H4m0 0 6-6m-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              className="press__arrow"
              onClick={() => step(1)}
              disabled={atEnd}
              aria-label="Next article"
              aria-controls="press-track"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m0 0-6-6m6 6-6 6" />
              </svg>
            </button>
          </div>
        </header>

        <ul ref={trackRef} id="press-track" className="press__track" aria-label="Press articles">
          {ARTICLES.map((a, i) => (
            <Reveal as="li" key={`${a.title}-${i}`} className="press-card reveal--up" delay={0.1 + i * 0.12}>
              {a.href ? (
                <a className="press-card__link" href={a.href} target="_blank" rel="noopener noreferrer">
                  <ArticleBody article={a} />
                </a>
              ) : (
                <article className="press-card__link">
                  <ArticleBody article={a} />
                </article>
              )}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
