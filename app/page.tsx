import Image from "next/image";
import Link from "next/link";
import { JsonLd, Prose } from "@/components/bits";
import FeatureList from "@/components/FeatureList";
import Video from "@/components/Video";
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
  ...SECTIONS.map((s) => ({ key: s.slug, title: s.title, blurb: s.blurb, section: s.slug as SectionSlug | null })),
  { key: "more", title: MORE.title, blurb: MORE.blurb, section: null },
];

// A few popular paywalled plugins, each with the first free alternative on its page.
const swaps = ["leveling", "welcome-and-goodbye", "reaction-roles", "moderator", "ticketing", "temporary-channels"].flatMap((slug) => {
  const f = data.features.find((x) => x.slug === slug && x.mee6.premium);
  const e = f?.entries.find((x) => x.verdict !== "avoid" && /^free\b/i.test(x.price));
  return f && e ? [{ f, alt: e.name }] : [];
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
      <section className="wrap hero">
        <div className="hero-grid">
        <div>
        <p className="eyebrow">For Discord server owners</p>
        <h1>Alternatives to MEE6</h1>
        <p className="lede">
          MEE6 charges €12 a month for {premiumCount} of its {data.features.length} plugins. Here&apos;s what to use instead,
          and most of it is free.
        </p>
        <div className="hero-actions">
          <a className="btn" href="#features">Find a replacement</a>
          <a className="btn secondary" href={SITE.discord}>Ask on Discord</a>
        </div>
        <div className="stat-row">
          <div className="stat"><b>{botCount}</b><span>bots reviewed</span></div>
          <div className="stat"><b>{data.features.length}</b><span>MEE6 plugins covered</span></div>
        </div>
        </div>
        <aside className="swap" aria-labelledby="swap-title">
          <p id="swap-title" className="swap-title">Paid on MEE6, free elsewhere</p>
          <ul>
            {swaps.map(({ f, alt }) => (
              <li key={f.slug}>
                <Link href={featurePath(f)} className="swap-row">
                  <span className="swap-f">{f.title}</span>
                  <span className="swap-was"><s>€12/mo</s></span>
                  <span className="swap-alt">{alt}</span>
                  <span className="chip free">Free</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        </div>
        <div className="cover">
          <Image src="/cover.png" alt="" width={1920} height={240} priority sizes="(max-width: 1160px) 100vw, 1120px" />
        </div>
      </section>

      <section className="wrap section" aria-labelledby="aio">
        <div className="section-head">
          <div>
            <h2 id="aio">Replace MEE6 in one go</h2>
            <p>These bots cover most of what MEE6 does. For most servers, any of them is a drop-in replacement.</p>
          </div>
          <Link href="/all-in-one-replacements">Compare all three</Link>
        </div>
        <div className="picks">
          {data.allInOne.map((b) => (
            <Link key={b.slug} href={`/all-in-one-replacements/${b.slug}`} className="pick">
              <h3>{b.name}</h3>
              <p>{b.tagline}</p>
              <span className="chip" style={{ alignSelf: "start" }}>{b.price}</span>
              <span className="more">Read the review</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section" id="features" aria-labelledby="by-feature" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <h2 id="by-feature">Or replace one plugin at a time</h2>
            <p>Pick the MEE6 feature you need. Each page compares the bots that do it, with prices.</p>
          </div>
        </div>
        <div className="groups">
          {groups.map((g) => (
            <div className="group" key={g.key}>
              <h3>{g.title}</h3>
              <p className="blurb">{g.blurb}</p>
              <FeatureList section={g.section} />
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section why" aria-labelledby="goal" style={{ paddingTop: 0 }}>
        <div>
          <h2 id="goal" style={{ marginBottom: 24 }}>Why this site exists</h2>
          <Prose md={goal} />
        </div>
        <div>
          <Video id="FAsGoexR_AA" title="MEE6 is Evil, by No Text To Speech" thumb="/video-thumb.jpg" />
          <p className="video-cap">
            Prefer watching? No Text To Speech made a video on MEE6&apos;s pricing that will probably put you off the bot for good.
          </p>
        </div>
      </section>

      <section className="wrap section cta-band" style={{ paddingTop: 0 }}>
        <div className="cta">
          <h3>Get help moving over</h3>
          <p>Join our Discord for help switching, advice on which bot fits your server, or more recommendations for a specific job.</p>
          <a className="btn" href={SITE.discord}>Join the Discord</a>
        </div>
        <div className="cta">
          <h3>Know a bot we missed?</h3>
          <p>Send it in and we&apos;ll take a look. Good suggestions end up on the list.</p>
          <Link className="btn secondary" href="/suggest">Suggest a bot</Link>
        </div>
      </section>
    </>
  );
}
