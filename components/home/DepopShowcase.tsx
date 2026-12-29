"use client";

import Image from "next/image";
import { useState } from "react";
import ViewportSection from "@/components/layout/ViewportSection";
import StickySectionTitle from "@/components/layout/StickySectionTitle";
import { standoutSellers } from "@/app/intelligence/depop-2026/snapshot";
import s from "./depop-showcase.module.css";

const shopUrl = "https://www.depop.com/anywearshop/";

// Short, verbatim excerpts from published five-star Depop buyer feedback.
// Customer handles are intentionally omitted.
const reviews = [
  "Fast shipping, came thoughtfully packaged and exactly as described.",
  "Will be keeping an eye out for more finds from this shop.",
  "Clothes were amazing, as described and would definitely buy again from this seller.",
] as const;

// Category totals are from the existing reviewed 2026 sales snapshot;
// photographs illustrate the archive category, not a claim about a single sale.
const highlights = [
  {
    label: "Archive leather bags",
    src: "/images/archive/preview/01-leather-collection.jpeg",
    alt: "Anywears' colourful collection of vintage leather bags",
  },
  {
    label: "Knee-high boots",
    src: "/images/archive/preview/04-burgundy-boots.jpeg",
    alt: "Burgundy pointed-toe knee-high leather boots from the Anywears archive",
  },
] as const;

export default function DepopShowcase() {
  const [active, setActive] = useState(0);
  function changeReview(direction: number) {
    setActive((current) => (current + direction + reviews.length) % reviews.length);
  }

  return (
    <ViewportSection id="depop" labelledBy="depop-heading" className={s.section}>
      <StickySectionTitle id="depop-heading" title="depop." className={s.heading} />

      <div className={s.layout}>
        <div className={s.intro}>
          <h3>Good finds.<br className={s.desktopBreak} /> Real trust<span>.</span></h3>
          <dl className={s.metrics} aria-label="Anywears Depop achievements">
            <div>
              <dt>Items sold</dt>
              <dd>401</dd>
            </div>
            <div>
              <dt>Five-star reviews</dt>
              <dd>200<span>+</span></dd>
            </div>
            <div>
              <dt>To reach Depop Top Seller</dt>
              <dd>6<span> mo.</span></dd>
            </div>
          </dl>
        </div>

        <div className={s.objects}>
          <div className={s.objectsHeading}>Sourcing highlights</div>
          <div className={s.objectGrid}>
            {highlights.map((item) => {
              const sold = standoutSellers.find((entry) => entry.label === item.label)?.items;
              return (
                <figure key={item.src} className={s.object}>
                  <div className={s.photo}>
                    <Image src={item.src} alt={item.alt} fill sizes="(max-width: 767px) 43vw, (max-width: 1279px) 23vw, 250px" />
                  </div>
                  <figcaption>
                    <span>{item.label}</span>
                    {sold !== undefined && <strong>{sold} sold</strong>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <p className={s.source}>Archive photographs · sales snapshot to 7 Dec 2026</p>
        </div>

        <div className={s.review} role="region" aria-label="Customer reviews">
          <div className={s.reviewTop}>
            <div className={s.stars} role="img" aria-label="Five out of five stars">★★★★★</div>
            <div className={s.controls}>
              <button type="button" onClick={() => changeReview(-1)} aria-label="Previous customer review">←</button>
              <span aria-label={`Review ${active + 1} of ${reviews.length}`}>{active + 1} / {reviews.length}</span>
              <button type="button" onClick={() => changeReview(1)} aria-label="Next customer review">→</button>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true" className={s.quoteArea}>
            <blockquote key={active} className={s.quote}>“{reviews[active]}”</blockquote>
            <span className={s.attribution}>Depop buyer</span>
          </div>
        </div>

        <a className={s.shopLink} href={shopUrl} target="_blank" rel="noopener noreferrer">
          <span>@anywearshop <span className={s.linkDetail}>· shop &amp; reviews</span></span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </ViewportSection>
  );
}
