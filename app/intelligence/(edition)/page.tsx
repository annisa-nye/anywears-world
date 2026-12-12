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
    </>
  );
}
