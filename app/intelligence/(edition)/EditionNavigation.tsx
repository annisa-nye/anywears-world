"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";
import styles from "./edition.module.css";

export default function EditionNavigation() {
  const pathname = usePathname();
  return (
    <nav className={styles.navigation} aria-label="Intelligence sections">
      {sections.map(({ number, name, path }) => (
        <Link key={path} href={path} aria-current={pathname === path ? "page" : undefined}>
          <span className={styles.mono}>{number}</span> {name}
        </Link>
      ))}
    </nav>
  );
}
