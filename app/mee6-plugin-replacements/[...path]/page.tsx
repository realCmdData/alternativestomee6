import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon } from "lucide-react";
import Carousel from "@/components/Carousel";
import Cta from "@/components/Cta";
import { Crumbs, JsonLd, Logo, PageHead, Price, Prose } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
  if (section) {
    const path = `/mee6-plugin-replacements/${section.slug}`;
    return (
      <>
        <div className="mx-auto w-full max-w-3xl px-5">
          <Crumbs path={path} items={[{ href: "/", label: "Home" }, { href: "/mee6-plugin-replacements", label: "By feature" }, { label: section.title }]} />
          <PageHead title={section.title}>{section.blurb}</PageHead>
          <FeatureList section={section.slug} />
        </div>
        <Cta />
      </>
    );
  }
  if (!feature) notFound();
  return <FeaturePage f={feature} />;
}

function FeaturePage({ f }: { f: Feature }) {
  const sec = SECTIONS.find((s) => s.slug === f.section);
  const i = data.features.indexOf(f);
  const prev = data.features[i - 1];
  const next = data.features[i + 1];
  const recommended = f.entries.filter((e) => e.verdict !== "avoid");
  const path = featurePath(f);

  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-5">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Alternatives to MEE6 ${f.title}`,
            itemListElement: recommended.map((e, n) => ({
              "@type": "ListItem",
              position: n + 1,
              item: {
                "@type": "SoftwareApplication",
                name: e.name,
                applicationCategory: "CommunicationApplication",
                operatingSystem: "Discord",
                ...(e.url && { url: e.url }),
                ...(e.logo && { image: new URL(e.logo, SITE.url).toString() }),
              },
            })),
          }}
        />
        <Crumbs
          path={path}
          items={[
            { href: "/", label: "Home" },
            { href: "/mee6-plugin-replacements", label: "By feature" },
            ...(sec ? [{ href: `/mee6-plugin-replacements/${sec.slug}`, label: sec.title }] : []),
            { label: f.title },
          ]}
        />
        <PageHead title={f.title}>
          {recommended.length === 1 ? "The bot we recommend" : `${recommended.length} bots we recommend`} instead of MEE6&apos;s {f.title}{" "}
          plugin.
        </PageHead>

        {(f.mee6.premium || f.mee6.quote || f.mee6.note) && (
          <Card aria-label="What MEE6 offers" className="mb-6 bg-muted/40">
            <CardContent className="grid gap-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <strong className="text-base">On MEE6</strong>
                {f.mee6.premium ? <Price price="€12/mo · Premium only" size="md" avoid align="end" /> : <Price price="Free plan" size="md" align="end" />}
              </div>
              {f.mee6.quote && <blockquote className="border-l-2 pl-4 text-base italic">&ldquo;{f.mee6.quote}&rdquo;</blockquote>}
              <p className="text-base text-muted-foreground">
                {f.mee6.quote && "That's MEE6's own description. It doesn't show what you can configure without paying. "}
                {f.mee6.note}
              </p>
            </CardContent>
          </Card>
        )}

        {f.entries.map((e, n) => {
          const avoid = e.verdict === "avoid";
          return (
            <section key={e.id} id={e.id} className="scroll-mt-20 border-t py-10">
              <div className="mb-6 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-4 sm:grid-cols-[auto_1fr_auto]">
                <Logo src={e.logo} name={e.name} size={56} />
                <div className="min-w-0">
                  <h2 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight">
                    {avoid ? <Badge variant="destructive">Avoid</Badge> : <span className="text-muted-foreground tabular-nums">{n + 1}.</span>}
                    {e.name}
                  </h2>
                  {e.url && (
                    <a className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" href={e.url} target="_blank" rel="noopener">
                      {new URL(e.url).hostname.replace(/^www\./, "")}
                      <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Price price={e.price} avoid={avoid} />
                </div>
              </div>
              <Carousel images={e.images} label={`${e.name} screenshots`} />
              <Prose md={e.body} className="text-[1.0625rem]" />
            </section>
          );
        })}

        <Separator />
        <nav className="grid gap-3 pt-8 sm:grid-cols-2" aria-label="More features">
          {prev && (
            <Link href={featurePath(prev)} className="group/p rounded-xl p-4 ring-1 ring-foreground/10 hover:bg-muted/50">
              <span className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeftIcon className="size-3.5" aria-hidden="true" /> Previous</span>
              <span className="mt-1 block font-medium">{prev.title}</span>
            </Link>
          )}
          {next && (
            <Link href={featurePath(next)} className="rounded-xl p-4 text-right ring-1 ring-foreground/10 hover:bg-muted/50 sm:col-start-2">
              <span className="flex items-center justify-end gap-1 text-sm text-muted-foreground">Next <ArrowRightIcon className="size-3.5" aria-hidden="true" /></span>
              <span className="mt-1 block font-medium">{next.title}</span>
            </Link>
          )}
        </nav>
      </div>
      <Cta feature={f.slug} />
    </>
  );
}
