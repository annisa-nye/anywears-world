import type { Metadata } from "next";
import Link from "next/link";
import Asterisk from "../Asterisk";
import { sections } from "./sections";
import styles from "./edition.module.css";

export const metadata: Metadata = {
  title: "Anywears Intelligence — Fashion through data",
  description: "An independent secondhand fashion research publication by Anywears World.",
};

export default function IntelligenceHome() {
  return (
    <>
      <header className={styles.hero}>
        <h1>Fashion<br />through data.</h1>
        <div className={styles.heroAside}>
          <Asterisk className={styles.asterisk} sizes="(max-width: 467px) 56px, (max-width: 1333px) 12vw, 160px" />
          <p>What we wore.<br />What we want.<br />What comes next.</p>
        </div>
      </header>
      <ol className={styles.contents} aria-label="In this publication">
        {sections.map(({ number, name, path, summary }) => (
          <li key={path}>
            <Link href={path}>
              <span className={styles.mono}>{number}</span>
              <h2>{name}</h2>
              <p>{summary}</p>
              <span aria-hidden="true" className={styles.arrow}>↗</span>
            </Link>
          </li>
        ))}
      </ol>
      <section className="mt-12 border-t border-brand-blue py-8">
        <h2 className="text-2xl tracking-tight text-brand-blue">From research to everyday selling.</h2>
        <p className="mt-3 max-w-xl leading-relaxed">Intelligence is our public research publication. For branded market pages and practical seller tools, visit Anywears Studio.</p>
        <Link href="/for-sellers" className="mt-4 inline-flex min-h-11 items-center text-brand-blue underline underline-offset-4">explore studio ↗</Link>
      </section>
    </>
  );
}
