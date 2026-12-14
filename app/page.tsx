import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { ButtonLink, JsonLd, Logo, Price, Prose } from "@/components/bits";
import Cta from "@/components/Cta";
import FeatureList, { Cmp } from "@/components/FeatureList";
import Video from "@/components/Video";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { MORE, SECTIONS, SITE, data, featurePath, type SectionSlug } from "@/lib/data";

const premiumCount = data.features.filter((f) => f.mee6.premium).length;
const botCount = new Set([
  ...data.allInOne.map((b) => b.name),
  ...data.features.flatMap((f) => f.entries.filter((e) => e.verdict !== "avoid").map((e) => e.name)),
]).size;

const goal = `Our problem with MEE6 is its business model, not its features. It sells itself as a free bot that does everything, then moves the features people rely on behind a paywall, one by one.

Its marketing aims at people who are new to running a Discord server, who come away thinking MEE6 is the only complete option. That impression is what sells premium plans.

This site lists bots that do the same jobs with fewer strings attached. If you use MEE6 and like it, that's your call. We just think running and moderating a server shouldn't need a monthly fee, and that you should know what the free plan leaves out before you commit.`;

const groups = [
  ...SECTIONS.map((s) => ({ key: s.slug, title: s.title, section: s.slug as SectionSlug | null })),
  { key: "more", title: MORE.title, section: null },
];

// A few popular paywalled plugins, each with the first free alternative on its page.
const swaps = ["leveling", "welcome-and-goodbye", "reaction-roles", "moderator", "ticketing", "temporary-channels"].flatMap((slug) => {
  const f = data.features.find((x) => x.slug === slug && x.mee6.premium);
  const e = f?.entries.find((x) => x.verdict !== "avoid" && /^free\b/i.test(x.price));
  return f && e ? [{ f, e }] : [];
});

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          url: SITE.url,
          description: "Free and fairer alternatives to MEE6 for Discord servers, organized by feature.",
        }}
      />
      <section className="mx-auto w-full max-w-5xl px-5 pt-16 sm:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="text-5xl leading-[1.02] font-bold tracking-tight sm:text-6xl">Alternatives to MEE6</h1>
            <p className="mt-5 max-w-[34ch] text-xl text-muted-foreground">
              MEE6 charges €12 a month for {premiumCount} of its {data.features.length} plugins. Here&apos;s what to use
              instead, and most of it is free.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#features" size="lg" className="h-11 px-5 text-base">Find a replacement</ButtonLink>
              <ButtonLink href={SITE.discord} variant="outline" size="lg" className="h-11 px-5 text-base">Ask on Discord</ButtonLink>
            </div>
            <dl className="mt-10 flex gap-10">
              {[
                [botCount, "bots reviewed"],
                [data.features.length, "MEE6 plugins covered"],
              ].map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-3xl font-bold tracking-tight">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Card aria-label="Paid on MEE6, free elsewhere" className="py-2 shadow-xl shadow-black/5">
            <ItemGroup className="gap-0 px-2">
              {swaps.map(({ f, e }) => (
                <Item key={f.slug} render={<Link href={featurePath(f)} />} className="px-3">
                  <ItemMedia>
                    <Logo src={e.logo} name={e.name} size={36} />
                  </ItemMedia>
                  <ItemContent className="min-w-0">
                    <ItemTitle>{f.title}</ItemTitle>
                    <ItemDescription>with {e.name}</ItemDescription>
                  </ItemContent>
                  <Cmp premium free />
                </Item>
              ))}
            </ItemGroup>
          </Card>
        </div>
        <div className="mt-16 overflow-hidden rounded-2xl ring-1 ring-foreground/10">
          <Image src="/cover.png" alt="" width={1920} height={240} priority sizes="(max-width: 1040px) 100vw, 1000px" className="h-auto w-full" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-5 pt-24" aria-labelledby="aio">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="aio" className="text-3xl font-bold tracking-tight sm:text-4xl">Replace MEE6 in one go</h2>
            <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">
              These bots cover most of what MEE6 does. For most servers, any of them is a drop-in replacement.
            </p>
          </div>
          <ButtonLink href="/all-in-one-replacements" variant="link" className="px-0 text-base">
            Compare all three <ArrowRightIcon data-icon="inline-end" />
          </ButtonLink>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {data.allInOne.map((b) => (
            <Link key={b.slug} href={`/all-in-one-replacements/${b.slug}`} className="group/pick rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <Card className="h-full gap-5 transition-colors group-hover/pick:bg-muted/40">
                <CardHeader className="gap-3">
                  <Logo src={b.logo} name={b.name} size={56} />
                  <CardTitle className="mt-2 text-xl font-semibold tracking-tight">{b.name}</CardTitle>
                  <CardDescription className="text-base">{b.tagline}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto [&_[data-slot=price-more]]:min-h-[2lh]">
                  <Price price={b.price} />
                </CardContent>
                <CardFooter className="justify-between text-sm font-medium">
                  Read the review
                  <ArrowRightIcon className="size-4 transition-transform group-hover/pick:translate-x-0.5" aria-hidden="true" />
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl scroll-mt-20 px-5 pt-24" id="features" aria-labelledby="by-feature">
        <h2 id="by-feature" className="text-3xl font-bold tracking-tight sm:text-4xl">Or replace one plugin at a time</h2>
        <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">
          Pick the MEE6 feature you need. Each page compares the bots that do it, with prices.
        </p>
        <div className="mt-10 grid gap-12">
          {groups.map((g) => (
            <div key={g.key}>
              <h3 className="mb-4 text-xl font-semibold tracking-tight">{g.title}</h3>
              <FeatureList section={g.section} />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-5xl items-start gap-10 px-5 pt-24 md:grid-cols-2" aria-labelledby="goal">
        <div>
          <h2 id="goal" className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Why this site exists</h2>
          <Prose md={goal} className="text-lg text-muted-foreground" />
        </div>
        <div>
          <Video id="FAsGoexR_AA" title="MEE6 is Evil, by No Text To Speech" thumb="/video-thumb.jpg" />
          <p className="mt-3 text-sm text-muted-foreground">
            Prefer watching? No Text To Speech made a video on MEE6&apos;s pricing that will probably put you off the bot for good.
          </p>
        </div>
      </section>

      <Cta />
    </>
  );
}
