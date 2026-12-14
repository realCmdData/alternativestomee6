import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/bits";
import { SITE } from "@/lib/data";

export const metadata: Metadata = {
  title: "Moving off MEE6: export your levels and switch bots",
  description: "Tools for exporting your MEE6 leveling data to another bot, plus where to get help switching your Discord server away from MEE6.",
  alternates: { canonical: "/resources-and-help-for-transitioning" },
};

const libs = [
  { name: "mee6-py-api", lang: "Python", url: "https://github.com/hyperevo/mee6-py-api" },
  { name: "mee6-levels-api", lang: "JavaScript", url: "https://github.com/rjt-rockx/mee6-levels-api" },
];

export default function Resources() {
  return (
    <div className="narrow">
      <Crumbs items={[{ href: "/", label: "Home" }, { label: "Moving over" }]} />
      <header className="page-head">
        <h1>Moving off MEE6</h1>
        <p className="lede">The hardest part of switching is usually your members&apos; levels. Here&apos;s how to take them with you.</p>
      </header>

      <section className="entry">
        <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>Export your leveling data</h2>
        <p>These libraries read your server&apos;s levels from MEE6&apos;s leveling API, so you can move them to another bot.</p>
        <ul className="list" style={{ marginTop: 20 }}>
          {libs.map((l) => (
            <li key={l.name}>
              <a className="row" href={l.url} target="_blank" rel="noopener" style={{ gridTemplateColumns: "1fr auto" }}>
                <span className="t">{l.name}</span>
                <span className="chip">{l.lang}</span>
              </a>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 20 }}>
          Some leveling bots can import a MEE6 leaderboard for you. See the{" "}
          <Link href="/mee6-plugin-replacements/essentials/leveling">leveling alternatives</Link>.
        </p>
      </section>

      <section className="entry">
        <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>Ask for help</h2>
        <p>
          Our Discord server is the place to ask about switching, which bot fits your server, or what to use for a specific job.
        </p>
        <a className="btn" href={SITE.discord} style={{ marginTop: 8 }}>Join the Discord</a>
      </section>
    </div>
  );
}
