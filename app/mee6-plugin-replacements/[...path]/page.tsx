import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Carousel from "@/components/Carousel";
import { Crumbs, JsonLd, PriceChip, Prose } from "@/components/bits";
import { SECTIONS, SITE, data, featureDescription, featurePath, type Feature } from "@/lib/data";
import FeatureList from "@/components/FeatureList";

type Params = Promise<{ path: string[] }>;

export const dynamicParams = false;
export const generateStaticParams = () => [
  ...SECTIONS.map((s) => ({ path: [s.slug] })),
  ...data.features.map((f) => ({ path: featurePath(f).split("/").slice(2) })),
];

async function resolve(params: Params) {
  const key = (await params).path.join("/");
  const section = SECTIONS.find((s) => s.slug === key);
  const feature = data.features.find((f) => featurePath(f) === `/mee6-plugin-replacements/${key}`);
  return { section, feature };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { section, feature } = await resolve(params);
  if (section)
    return {
      title: `${section.title}: MEE6 plugin replacements`,
      description: `${section.blurb} Free and cheaper alternatives to MEE6's ${section.title.toLowerCase()} plugins.`,
      alternates: { canonical: `/mee6-plugin-replacements/${section.slug}` },
    };
  if (!feature) return {};
  return {
    title: `Best free alternatives to MEE6 ${feature.title}`,
    description: featureDescription(feature),
    alternates: { canonical: featurePath(feature) },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { section, feature } = await resolve(params);
  if (section)
    return (
      <div className="narrow">
        <Crumbs items={[{ href: "/", label: "Home" }, { href: "/mee6-plugin-replacements", label: "By feature" }, { label: section.title }]} />
        <header className="page-head">
          <h1>{section.title}</h1>
          <p className="lede">{section.blurb}</p>
        </header>
        <FeatureList section={section.slug} />
      </div>
    );
  if (!feature) notFound();
  return <FeaturePage f={feature} />;
}

function FeaturePage({ f }: { f: Feature }) {
  const sec = SECTIONS.find((s) => s.slug === f.section);
  const i = data.features.indexOf(f);
  const prev = data.features[i - 1];
  const next = data.features[i + 1];
  const recommended = f.entries.filter((e) => e.verdict !== "avoid");

  return (
    <div className="narrow">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Alternatives to MEE6 ${f.title}`,
          itemListElement: recommended.map((e, n) => ({
            "@type": "ListItem",
            position: n + 1,
            item: { "@type": "SoftwareApplication", name: e.name, applicationCategory: "CommunicationApplication", operatingSystem: "Discord", ...(e.url && { url: e.url }) },
          })),
        }}
      />
      <Crumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/mee6-plugin-replacements", label: "By feature" },
          ...(sec ? [{ href: `/mee6-plugin-replacements/${sec.slug}`, label: sec.title }] : []),
          { label: f.title },
        ]}
      />
      <header className="page-head">
        <h1>{f.title}</h1>
        <p className="lede">
          {recommended.length === 1 ? "The bot we recommend" : `${recommended.length} bots we recommend`} instead of MEE6&apos;s{" "}
          {f.title} plugin.
        </p>
      </header>

      {(f.mee6.premium || f.mee6.quote || f.mee6.note) && (
        <aside className="mee6" aria-label="What MEE6 offers">
          <div className="mee6-top">
            <strong>On MEE6</strong>
            {f.mee6.premium ? <span className="chip pay">Premium only · €12/mo</span> : <span className="chip">Free plan</span>}
          </div>
          {f.mee6.quote && <blockquote>&ldquo;{f.mee6.quote}&rdquo;</blockquote>}
          <p>
            {f.mee6.quote && "That's MEE6's own description. It doesn't show what you can configure without paying. "}
            {f.mee6.note}
          </p>
        </aside>
      )}

      {f.entries.length > 1 && (
        <table className="glance">
          <caption>At a glance</caption>
          <thead className="sr-only"><tr><th>Bot</th><th>Price</th></tr></thead>
          <tbody>
            {f.entries.map((e) => (
              <tr key={e.id} className={e.verdict === "avoid" ? "avoid" : undefined}>
                <th scope="row"><a href={`#${e.id}`} style={{ color: "inherit" }}>{e.name}</a></th>
                <td>{e.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {f.entries.map((e, n) => (
        <section key={e.id} id={e.id} className={`entry${e.verdict === "avoid" ? " avoid" : ""}`}>
          <div className="entry-head">
            <h2>
              {e.verdict !== "avoid" && <span className="n">{n + 1}</span>}
              {e.verdict === "avoid" ? `Avoid: ${e.name}` : e.name}
            </h2>
          </div>
          <div className="entry-meta">
            {e.verdict === "avoid" ? <span className="chip pay">{e.price}</span> : <PriceChip price={e.price} />}
            {e.url && (
              <a className="btn small secondary" href={e.url} target="_blank" rel="noopener">
                Visit {e.name.replace(/ \(.*\)$/, "")}
              </a>
            )}
          </div>
          <Carousel images={e.images} label={`${e.name} screenshots`} />
          <Prose md={e.body} />
        </section>
      ))}

      <p className="muted" style={{ fontSize: "0.9375rem", marginTop: 24 }}>
        Using something better? <Link href={`/suggest?feature=${f.slug}`}>Suggest it</Link> or tell us on{" "}
        <a href={SITE.discord}>Discord</a>.
      </p>

      <nav className="pager" aria-label="More features">
        {prev && <Link href={featurePath(prev)}><small>Previous</small>{prev.title}</Link>}
        {next && <Link className="next" href={featurePath(next)}><small>Next</small>{next.title}</Link>}
      </nav>
    </div>
  );
}
