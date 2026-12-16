import Link from "next/link";
import s from "./landing.module.css";

/** The design's lo-fi landing page. `blur` renders it as the backdrop of a modal. */
export default function Landing({ blur }: { blur?: "light" | "strong" }) {
  const content = (
    <div className={s.page}>
      <header className={s.nav}>
        <span className={s.logo} role="img" aria-label="Creators.app" />
        <nav className={s.links} aria-label="Main">
          {[1, 2, 3, 4].map((n) => <a key={n} href="#top">Nav {n}</a>)}
        </nav>
        <div className={s.actions}>
          <Link href="/signin" className={s.signin}>Sign In</Link>
          <Link href="/signin" className={s.join}>Join as a Creator</Link>
        </div>
      </header>
      <main id="top" className={s.hero}>
        <p className={s.eyebrow}>Placeholder eyebrow text</p>
        <h1>Lo-Fi Dummy Headline Goes Here</h1>
        <p className={s.copy}>Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.</p>
        <div className={s.cta}>
          <Link href="/signin" className={s.start}>Get Started</Link>
          <a href="#more" className={s.more}>Learn More</a>
        </div>
        <div id="more" className={s.image}>Image placeholder</div>
      </main>
    </div>
  );
  if (!blur) return content;
  return <div className={`${s.backdrop} ${s[blur]}`} aria-hidden inert>{content}</div>;
}
