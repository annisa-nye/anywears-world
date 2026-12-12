import type { MarketLink } from "@/lib/market/types";
import EditorialDirectoryHeading from "./EditorialDirectoryHeading";
import EmailDirectoryRow from "./EmailDirectoryRow";

const rowClassName = "group grid min-h-11 grid-cols-[1.375rem_minmax(0,1fr)_auto_1rem] content-center items-baseline gap-x-2 px-1 py-2 active:bg-(--seller-accent) focus-visible:outline-2 focus-visible:-outline-offset-2 motion-safe:transition-colors motion-safe:duration-150 sm:gap-x-4 sm:px-2";

export default function EditorialDirectory({ links, guest }: { links: MarketLink[]; guest: boolean }) {
  const muted = guest ? "text-(--seller-primary)/85" : "text-brand-blue/85";
  const descriptorWidth = guest ? "max-w-[46vw] wrap-anywhere" : "";
  return (
    <section aria-labelledby="seller-directory-heading" className={`text-(--seller-primary) ${guest ? "mt-9" : "mt-4 sm:mt-7"}`}>
      <EditorialDirectoryHeading />
      <ol aria-label="Online links" role="list" className={`border-t border-current ${guest ? "mt-2.5" : "mt-1.5"}`}>
        {links.map(({ name, href, descriptor, reviews }, index) => {
          const title = (
            <>
              <span aria-hidden="true" className="font-mono text-[0.6875rem] tabular-nums tracking-wide">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-lg font-medium leading-tight tracking-tight sm:text-xl">
                {name}
                {reviews && (
                  <span className={`mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs leading-tight font-normal tracking-normal ${muted}`}>
                    <span aria-hidden="true" className="flex gap-px text-(--seller-primary)">
                      {Array.from({ length: reviews.rating }, (_, index) => (
                        <svg key={index} viewBox="0 0 20 20" className="size-2.5 fill-current" focusable="false">
                          <path d="m10 0 3.09 6.27 6.91 1-5 4.87 1.18 6.88L10 15.77l-6.18 3.25L5 12.14 0 7.27l6.91-1L10 0Z" />
                        </svg>
                      ))}
                    </span>
                    <span className="sr-only">{reviews.rating}-star rating, </span>
                    <span>{reviews.count} reviews</span>
                  </span>
                )}
              </span>
            </>
          );

          return (
            <li key={name} className="border-b border-current">
              {href.startsWith("mailto:") ? (
                <EmailDirectoryRow email={href.slice("mailto:".length)} className={rowClassName}>
                  {title}
                </EmailDirectoryRow>
              ) : (
                <a href={href} className={rowClassName}>
                  {title}
                  <span className={`${descriptorWidth} text-right text-xs leading-tight ${muted} sm:text-sm`}>{descriptor}</span>
                  <span
                    aria-hidden="true"
                    className="text-right text-base leading-none motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
