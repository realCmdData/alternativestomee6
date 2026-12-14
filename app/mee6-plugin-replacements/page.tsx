import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/bits";
import FeatureList from "@/components/FeatureList";
import { MORE, SECTIONS, data } from "@/lib/data";

export const metadata: Metadata = {
  title: "MEE6 plugin replacements, feature by feature",
  description:
    "Every MEE6 plugin and the free or cheaper Discord bots that replace it: leveling, moderation, welcome messages, reaction roles, tickets, polls, music and more.",
  alternates: { canonical: "/mee6-plugin-replacements" },
};

export default function PluginIndex() {
  const premium = data.features.filter((f) => f.mee6.premium).length;
  return (
    <div className="wrap">
      <Crumbs items={[{ href: "/", label: "Home" }, { label: "By feature" }]} />
      <header className="page-head">
        <h1>MEE6 plugin replacements</h1>
        <p className="lede">
          Bots that replace one MEE6 plugin each, sometimes several per plugin. {premium} of these {data.features.length} plugins
          are Premium only on MEE6.
        </p>
      </header>
      <div className="groups" style={{ paddingBottom: 40 }}>
        {SECTIONS.map((s) => (
          <div className="group" key={s.slug}>
            <h3><Link href={`/mee6-plugin-replacements/${s.slug}`} style={{ color: "inherit" }}>{s.title}</Link></h3>
            <p className="blurb">{s.blurb}</p>
            <FeatureList section={s.slug} />
          </div>
        ))}
        <div className="group">
          <h3>{MORE.title}</h3>
          <p className="blurb">{MORE.blurb}</p>
          <FeatureList section={null} />
        </div>
      </div>
    </div>
  );
}
