import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, Logo, Price, Prose } from "@/components/bits";
import { data } from "@/lib/data";

export const metadata: Metadata = {
  title: "All-in-one MEE6 replacements",
  description: `Bots that replace MEE6 entirely: ${data.allInOne.map((b) => b.name).join(", ")}. What each is best at, who it suits, and what it costs.`,
  alternates: { canonical: "/all-in-one-replacements" },
};

export default function AllInOne() {
  return (
    <div className="wrap">
      <Crumbs items={[{ href: "/", label: "Home" }, { label: "All-in-one bots" }]} />
      <header className="page-head">
        <h1>All-in-one replacements</h1>
        <p className="lede">
          These bots cover most of what MEE6 does, so for most servers they&apos;re a drop-in replacement. If you only need one
          feature, <Link href="/mee6-plugin-replacements">browse by feature</Link> instead.
        </p>
      </header>
      <div style={{ maxWidth: 760 }}>
        {data.allInOne.map((b) => (
          <section className="entry" key={b.slug}>
            <div className="entry-head">
              <Logo src={b.logo} name={b.name} size={56} />
              <div className="entry-title">
                <h2><Link href={`/all-in-one-replacements/${b.slug}`} style={{ color: "inherit" }}>{b.name}</Link></h2>
                <span className="muted">{b.tagline}</span>
              </div>
              <Price price={b.price} />
            </div>
            <Prose md={b.bestFor} />
            <p style={{ marginTop: 16 }}><Link href={`/all-in-one-replacements/${b.slug}`}>Full review of {b.name}</Link></p>
          </section>
        ))}
      </div>
    </div>
  );
}
