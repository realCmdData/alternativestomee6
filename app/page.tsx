import Link from "next/link";
import { JsonLd, Page, Prose } from "@/components/bits";
import Cta from "@/components/Cta";
import { botGroup, pluginGroups } from "@/components/FeatureList";
import Finder from "@/components/Finder";
import Video from "@/components/Video";
import { SITE, premiumCount } from "@/lib/data";
import { getData } from "@/lib/github";

const goal = `Our problem with MEE6 is its business model, not its features. It sells itself as a free bot that does everything, then moves the features people rely on behind a paywall, one by one.

Its marketing aims at people who are new to running a Discord server, who come away thinking MEE6 is the only complete option. That impression is what sells premium plans.

This site lists bots that do the same jobs with fewer strings attached. If you use MEE6 and like it, that's your call. We just think running and moderating a server shouldn't need a monthly fee, and that you should know what the free plan leaves out before you commit.`;

export default async function Home() {
  const data = await getData();
  const botCount = new Set([
    ...data.allInOne.map((b) => b.name),
    ...data.features.flatMap((f) => f.entries.filter((e) => e.verdict !== "avoid").map((e) => e.name)),
  ]).size;
  const bots = botGroup(
    data,
    <>
      Each covers most of what MEE6 does.{" "}
      <Link href="/all-in-one-replacements" className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
        Compare them
      </Link>
    </>,
  );
  return (
    <Page>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          url: SITE.url,
          description: "Free and fairer alternatives to MEE6 for Discord servers, organized by feature.",
        }}
      />
      <header className="pt-8 pb-6 sm:pt-10">
        <h1 className="text-3xl leading-[1.05] font-bold tracking-tight sm:text-5xl">Alternatives to MEE6</h1>
        <p className="mt-3 text-muted-foreground sm:text-lg">
          MEE6 charges €12 a month for {premiumCount(data)} of its {data.features.length} plugins. Here&apos;s what to use instead, and most
          of it is free.
        </p>
      </header>
      <Finder groups={[bots, ...pluginGroups(data)]} placeholder={`Search ${data.features.length} plugins and ${botCount} bots`} />

      <section className="mt-20 grid items-start gap-x-12 gap-y-8 border-t pt-10 md:grid-cols-2" aria-labelledby="goal">
        <div>
          <h2 id="goal" className="mb-4 text-2xl font-bold tracking-tight">Why this site exists</h2>
          <Prose md={goal} className="text-muted-foreground" />
        </div>
        <div>
          <Video id="FAsGoexR_AA" title="MEE6 is Evil, by No Text To Speech" thumb="/video-thumb.jpg" />
          <p className="mt-3 text-sm text-muted-foreground">
            Prefer watching? No Text To Speech made a video on MEE6&apos;s pricing that will probably put you off the bot for good.
          </p>
        </div>
      </section>

      <Cta />
    </Page>
  );
}
