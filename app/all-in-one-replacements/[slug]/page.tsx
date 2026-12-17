import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLinkIcon } from "lucide-react";
import Carousel from "@/components/Carousel";
import Cta from "@/components/Cta";
import { ButtonLink, Crumbs, JsonLd, Logo, Page, PageHead, Price, Prose, SideNav, Split } from "@/components/bits";
import { SITE, featurePath } from "@/lib/data";
import { getData } from "@/lib/github";
import { excerpt, toText } from "@/lib/markdown";

export const generateStaticParams = async () => (await getData()).allInOne.map((b) => ({ slug: b.slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return (await getData()).allInOne.find((b) => b.slug === slug);
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await find(params);
  if (!b) return {};
  return {
    title: { absolute: `${b.name} review: an all-in-one MEE6 alternative` },
    description: excerpt(`${b.tagline} ${b.bestFor}`),
    alternates: { canonical: `/all-in-one-replacements/${b.slug}` },
  };
}

export default async function BotPage({ params }: { params: Promise<{ slug: string }> }) {
  const b = await find(params);
  if (!b) notFound();
  const data = await getData();
  const alsoIn = data.features.filter((f) => f.entries.some((e) => e.name === b.name));
  const path = `/all-in-one-replacements/${b.slug}`;

  return (
    <Page>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: b.name,
          applicationCategory: "CommunicationApplication",
          operatingSystem: "Discord",
          url: b.url,
          description: b.tagline,
          ...(b.logo && { image: new URL(b.logo, SITE.url).toString() }),
          review: { "@type": "Review", author: { "@type": "Organization", name: SITE.name }, reviewBody: toText(b.overview) },
        }}
      />
      <Crumbs path={path} items={[{ href: "/", label: "Home" }, { href: "/all-in-one-replacements", label: "All-in-one bots" }, { label: b.name }]} />
      <Split
        head={
          <>
            <Logo src={b.logo} name={b.name} size={56} className="mb-5" />
            <PageHead title={b.name}>{b.tagline}</PageHead>
            <div className="mt-4 mb-5"><Price price={b.price} /></div>
            <ButtonLink href={b.url} size="lg" className="px-3.5">
              Visit {b.name} <ExternalLinkIcon data-icon="inline-end" />
            </ButtonLink>
          </>
        }
        after={
          <SideNav
            title="Other all-in-one bots"
            links={data.allInOne.filter((o) => o !== b).map((o) => ({ href: `/all-in-one-replacements/${o.slug}`, label: o.name }))}
          />
        }
      >
        <Carousel images={b.images} label={`${b.name} screenshots`} />
        <div className="grid max-w-[68ch] gap-10">
          {[
            ["Overview", b.overview],
            ["Who it's for", b.bestFor],
            ["Pricing", b.pricing],
          ].map(([h, md]) => (
            <section key={h}>
              <h2 className="mb-2 text-xl font-bold tracking-tight">{h}</h2>
              <Prose md={md} />
            </section>
          ))}
          {alsoIn.length > 0 && (
            <section>
              <h2 className="mb-2 text-xl font-bold tracking-tight">Also recommended for</h2>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {alsoIn.map((f) => (
                  <li key={f.slug}>
                    <Link href={featurePath(f)} className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">{f.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Split>
      <Cta />
    </Page>
  );
}
