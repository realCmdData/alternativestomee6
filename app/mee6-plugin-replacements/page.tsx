import type { Metadata } from "next";
import { Crumbs, Page, PageHead } from "@/components/bits";
import Cta from "@/components/Cta";
import { pluginGroups } from "@/components/FeatureList";
import Finder from "@/components/Finder";
import { premiumCount } from "@/lib/data";
import { getData } from "@/lib/github";

export const metadata: Metadata = {
  title: "MEE6 plugin replacements, feature by feature",
  description:
    "Every MEE6 plugin and the free or cheaper Discord bots that replace it: leveling, moderation, welcome messages, reaction roles, tickets, polls, music and more.",
  alternates: { canonical: "/mee6-plugin-replacements" },
};

export default async function PluginIndex() {
  const data = await getData();
  return (
    <Page>
      <Crumbs path="/mee6-plugin-replacements" items={[{ href: "/", label: "Home" }, { label: "Plugins" }]} />
      <PageHead title="MEE6 plugin replacements">
        Bots that replace one MEE6 plugin each, sometimes several per plugin. {premiumCount(data)} of these {data.features.length} plugins are
        Premium only on MEE6.
      </PageHead>
      <div className="mt-6">
        <Finder groups={pluginGroups(data)} placeholder={`Search ${data.features.length} plugins`} />
      </div>
      <Cta />
    </Page>
  );
}
