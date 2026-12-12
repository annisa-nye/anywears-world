import Link from "next/link";
import Asterisk from "../Asterisk";
import EditionNavigation from "./EditionNavigation";
import styles from "./edition.module.css";

export default function EditionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.edition}>
      <a href="#edition-content" className={styles.skip}>Skip to content</a>
      <header className={styles.masthead}>
        <Link href="/intelligence" className={styles.wordmark}>
          Anywears Intelligence <Asterisk className={styles.wordmarkAsterisk} sizes="24px" />
        </Link>
        <Link href="/" className={styles.world}>Anywears World <span aria-hidden="true">↗</span></Link>
      </header>
      <EditionNavigation />
      <main id="edition-content">{children}</main>
      <footer className={styles.footer}>
        <Link href="/intelligence">Anywears Intelligence</Link>
        <Link href="/">Anywears World <span aria-hidden="true">↗</span></Link>
      </footer>
    </div>
  );
}
