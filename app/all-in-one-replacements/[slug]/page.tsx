import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Carousel from "@/components/Carousel";
import { Crumbs, JsonLd, Logo, Price, Prose } from "@/components/bits";
import { SITE, data, featurePath } from "@/lib/data";
import { toText } from "@/lib/markdown";

export const dynamicParams = false;
export const generateStaticParams = () => data.allInOne.map((b) => ({ slug: b.slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return data.allInOne.find((b) => b.slug === slug);
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await find(params);
  if (!b) return {};
  return {
    title: `${b.name} review: an all-in-one MEE6 alternative`,
    description: `${b.tagline} ${toText(b.bestFor)}`.slice(0, 300),
    alternates: { canonical: `/all-in-one-replacements/${b.slug}` },
  };
}

export default async function BotPage({ params }: { params: Promise<{ slug: string }> }) {
  const b = await find(params);
  if (!b) notFound();
  const i = data.allInOne.indexOf(b);
  const prev = data.allInOne[i - 1];
  const next = data.allInOne[i + 1];
  const alsoIn = data.features.filter((f) => f.entries.some((e) => e.name === b.name));

  return (
    <div className="narrow">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: b.name,
          applicationCategory: "CommunicationApplication",
          operatingSystem: "Discord",
          url: b.url,
          description: b.tagline,
          review: { "@type": "Review", author: { "@type": "Organization", name: SITE.name }, reviewBody: toText(b.overview) },
        }}
      />
      <Crumbs items={[{ href: "/", label: "Home" }, { href: "/all-in-one-replacements", label: "All-in-one bots" }, { label: b.name }]} />
      <header className="page-head">
        <Logo src={b.logo} name={b.name} size={72} />
        <h1>{b.name}</h1>
        <p className="lede">{b.tagline}</p>
        <div className="buy">
          <Price price={b.price} />
          <a className="btn" href={b.url} target="_blank" rel="noopener">Visit {b.name}</a>
        </div>
      </header>
      <Carousel images={b.images} label={`${b.name} screenshots`} />
      <div className="bot-sections">
        <section><h2>Overview</h2><Prose md={b.overview} /></section>
        <section><h2>Who it&apos;s for</h2><Prose md={b.bestFor} /></section>
        <section><h2>Pricing</h2><Prose md={b.pricing} /></section>
        {alsoIn.length > 0 && (
          <section>
            <h2>Also recommended for</h2>
            <div className="covers">
              {alsoIn.map((f) => <Link key={f.slug} href={featurePath(f)}>{f.title}</Link>)}
            </div>
          </section>
        )}
      </div>
      <nav className="pager" aria-label="More all-in-one bots">
        {prev && <Link href={`/all-in-one-replacements/${prev.slug}`}><small>Previous</small>{prev.name}</Link>}
        {next && <Link className="next" href={`/all-in-one-replacements/${next.slug}`}><small>Next</small>{next.name}</Link>}
      </nav>
    </div>
  );
}
