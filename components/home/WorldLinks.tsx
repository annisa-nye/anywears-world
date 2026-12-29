import Link from "next/link";

export default function WorldLinks({ light = false }: { light?: boolean }) {
  return (
    <nav aria-label="Explore Anywears World" className={`flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm ${light ? "text-brand-pink" : "text-brand-blue"}`}>
      <Link className="inline-flex min-h-11 items-center border-b border-current py-1 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4" href="/archive">shop &amp; archive</Link>
      <Link className="inline-flex min-h-11 items-center border-b border-current py-1 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4" href="/for-sellers">studio</Link>
      <Link className="inline-flex min-h-11 items-center border-b border-current py-1 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4" href="/intelligence">intelligence</Link>
    </nav>
  );
}
