import Image from "next/image";

export default function Home() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <Image
          src="/assets/logo-1.png"
          alt="Dynalimb"
          width={160}
          height={64}
          priority
          className="brand-logo"
        />
      </header>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">Website foundation</p>
        <h1 id="page-title">Dynalimb</h1>
        <p className="intro-copy">
          The website is ready to take shape, one section at a time.
        </p>
      </section>

      <footer className="site-footer">
        <span>Dynalimb</span>
        <span>Website in progress</span>
      </footer>
    </main>
  );
}
