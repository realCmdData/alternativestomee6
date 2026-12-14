import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, Prose } from "@/components/bits";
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
      <table className="glance" style={{ marginBottom: 72 }}>
        <caption>At a glance</caption>
        <thead className="sr-only">
          <tr><th>Bot</th><th>Best for</th><th>Price</th></tr>
        </thead>
        <tbody>
          {data.allInOne.map((b) => (
            <tr key={b.slug}>
              <th scope="row"><Link href={`/all-in-one-replacements/${b.slug}`}>{b.name}</Link></th>
              <td>{b.tagline}</td>
              <td style={{ whiteSpace: "nowrap", paddingLeft: 16 }}>{b.price}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="narrow" style={{ width: "100%", maxWidth: 760, marginInline: 0 }}>
        {data.allInOne.map((b) => (
          <section className="entry" key={b.slug}>
            <div className="entry-head">
              <h2><Link href={`/all-in-one-replacements/${b.slug}`} style={{ color: "inherit" }}>{b.name}</Link></h2>
              <span className="chip">{b.price}</span>
            </div>
            <Prose md={b.bestFor} />
            <p style={{ marginTop: 16 }}><Link href={`/all-in-one-replacements/${b.slug}`}>Full review of {b.name}</Link></p>
          </section>
        ))}
      </div>
    </div>
  );
}
