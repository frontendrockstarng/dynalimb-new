import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

const SERVICES = [
  {
    title: "Prosthetics & Orthotics",
    body: "We bring together clinical expertise, digital innovation and advanced manufacturing to deliver better prosthetic and orthotic care.",
    image: "/assets/service-prosthetics.webp",
    alt: "Two people sitting on the floor wearing prosthetic legs and sneakers",
    position: "center 40%",
    tone: "teal",
  },
  {
    title: "3D Design & manufacturing",
    body: "3D scanning, digital modelling and advanced fabrication to produce custom devices locally.",
    image: "/assets/service-3d.webp",
    alt: "Close-up of a 3D printer nozzle printing a part",
    position: "center",
    tone: "blue",
  },
  {
    title: "Clinical care & rehabilitation",
    body: "From assessment and fitting to rehabilitation and follow-up, we support you throughout your journey.",
    image: "/assets/service-rehab.webp",
    alt: "A physiotherapist stretching a patient's prosthetic leg",
    position: "center 30%",
    tone: "lilac",
  },
  {
    title: "Digital health technology",
    body: "Through DynaX, we equip healthcare professionals to assess, design and manage care.",
    image: "/assets/service-digital.jpg",
    alt: "A typewriter with a page reading “Telehealth”",
    position: "center 55%",
    tone: "lime",
  },
];

export function Services() {
  return (
    <section className="services" id="services" aria-labelledby="services-title">
      <div className="container">
        <header className="services__head">
          <BlurText as="p" className="services__eyebrow" text="What we do" stagger={0.02} />
          <h2 id="services-title" className="services__title">
            <BlurText
              className="services__title-line"
              text="Personalized mobility solutions,"
              delay={0.1}
            />{" "}
            <BlurText
              className="services__title-line"
              text="powered by technology"
              delay={0.4}
            />
          </h2>
          <BlurText
            as="p"
            className="services__intro"
            text="We bring together clinical expertise, digital innovation and advanced manufacturing to deliver better prosthetic and orthotic care."
            delay={0.5}
            stagger={0.006}
          />
        </header>

        <ul className="services__grid">
          {SERVICES.map((s, i) => (
            <Reveal
              as="li"
              key={s.title}
              className={`service-card service-card--${s.tone} reveal--up`}
              // Right-hand cards follow their left neighbour slightly later
              delay={i % 2 === 1 ? 0.15 : 0}
            >
              <div className="service-card__body">
                <BlurText as="h3" className="service-card__title" text={s.title} delay={0.3} />
                <BlurText
                  as="p"
                  className="service-card__text"
                  text={s.body}
                  delay={0.5}
                  stagger={0.006}
                />
              </div>
              <div className="service-card__media">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(width < 768px) 100vw, 45vw"
                  style={{ objectPosition: s.position }}
                />
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
