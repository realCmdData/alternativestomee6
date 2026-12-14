import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, PageHead } from "@/components/bits";
import Cta from "@/components/Cta";
import FeatureList from "@/components/FeatureList";
import { MORE, SECTIONS, data, type SectionSlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "MEE6 plugin replacements, feature by feature",
  description:
    "Every MEE6 plugin and the free or cheaper Discord bots that replace it: leveling, moderation, welcome messages, reaction roles, tickets, polls, music and more.",
  alternates: { canonical: "/mee6-plugin-replacements" },
};

export default function PluginIndex() {
  const premium = data.features.filter((f) => f.mee6.premium).length;
  return (
    <>
      <div className="mx-auto w-full max-w-5xl px-5">
        <Crumbs path="/mee6-plugin-replacements" items={[{ href: "/", label: "Home" }, { label: "By feature" }]} />
        <PageHead title="MEE6 plugin replacements">
          Bots that replace one MEE6 plugin each, sometimes several per plugin. {premium} of these {data.features.length} plugins are
          Premium only on MEE6.
        </PageHead>
        <div className="grid gap-12">
          {[...SECTIONS.map((s) => ({ key: s.slug, title: s.title, href: `/mee6-plugin-replacements/${s.slug}`, section: s.slug as SectionSlug | null })), { key: "more", title: MORE.title, href: "", section: null }].map((g) => (
            <div key={g.key}>
              <h2 className="mb-4 text-xl font-semibold tracking-tight">
                {g.href ? <Link href={g.href} className="hover:underline hover:underline-offset-4">{g.title}</Link> : g.title}
              </h2>
              <FeatureList section={g.section} />
            </div>
          ))}
        </div>
      </div>
      <Cta />
    </>
  );
}
