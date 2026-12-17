import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLinkIcon } from "lucide-react";
import Carousel from "@/components/Carousel";
import Cta from "@/components/Cta";
import { ButtonLink, Crumbs, JsonLd, Logo, Page as Shell, PageHead, Price, Prose, SideNav, Split } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { MORE, SECTIONS, SITE, featureDescription, featurePath, featuresIn, listNames, type Feature, type SiteData } from "@/lib/data";
import { getData } from "@/lib/github";
import FeatureList from "@/components/FeatureList";

type Params = Promise<{ path: string[] }>;

export const generateStaticParams = async () => [
  ...SECTIONS.map((s) => ({ path: [s.slug] })),
  ...(await getData()).features.map((f) => ({ path: featurePath(f).split("/").slice(2) })),
];

async function resolve(params: Params) {
  const data = await getData();
  const key = (await params).path.join("/");
  const section = SECTIONS.find((s) => s.slug === key);
  const feature = data.features.find((f) => featurePath(f) === `/mee6-plugin-replacements/${key}`);
  return { data, section, feature };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { data, section, feature } = await resolve(params);
  if (section)
    return {
      title: { absolute: `${section.title}: MEE6 plugin replacements` },
      description: `Free and cheaper alternatives to these MEE6 plugins: ${listNames(featuresIn(data, section.slug).map((f) => f.title))}.`,
      alternates: { canonical: `/mee6-plugin-replacements/${section.slug}` },
    };
  if (!feature) return {};
  return {
    title: { absolute: `Free alternatives to MEE6 ${feature.title}` },
    description: featureDescription(feature),
    alternates: { canonical: featurePath(feature) },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { data, section, feature } = await resolve(params);
  if (section) {
    const path = `/mee6-plugin-replacements/${section.slug}`;
    return (
      <Shell>
        <Crumbs path={path} items={[{ href: "/", label: "Home" }, { href: "/mee6-plugin-replacements", label: "Plugins" }, { label: section.title }]} />
        <Split
          head={<PageHead title={section.title}>{section.blurb}</PageHead>}
          after={
            <SideNav
              title="Other plugins"
              links={[
                ...SECTIONS.filter((o) => o !== section).map((o) => ({ href: `/mee6-plugin-replacements/${o.slug}`, label: o.title })),
                { href: "/mee6-plugin-replacements", label: "All plugins" },
              ]}
            />
          }
        >
          <FeatureList data={data} section={section.slug} />
        </Split>
        <Cta />
      </Shell>
    );
  }
  if (!feature) notFound();
  return <FeaturePage data={data} f={feature} />;
}

function FeaturePage({ data, f }: { data: SiteData; f: Feature }) {
  const sec = SECTIONS.find((s) => s.slug === f.section);
  const recommended = f.entries.filter((e) => e.verdict !== "avoid");
  const path = featurePath(f);

  return (
    <Shell>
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
          { href: "/mee6-plugin-replacements", label: "Plugins" },
          ...(sec ? [{ href: `/mee6-plugin-replacements/${sec.slug}`, label: sec.title }] : []),
          { label: f.title },
        ]}
      />
      <Split
        head={
          <PageHead title={f.title}>
            {recommended.length === 0 ? "No picks yet" : recommended.length === 1 ? "The bot we recommend" : `${recommended.length} bots we recommend`}{" "}
            {recommended.length === 0 ? "for replacing" : "instead of"} MEE6&apos;s {f.title} plugin.
          </PageHead>
        }
        after={
          <div className="grid gap-8">
            <section>
              <h2 className="mb-1 text-sm font-semibold">On MEE6</h2>
              <Price price={f.mee6.premium ? (f.mee6.price ? `${f.mee6.price} · Not included in Premium` : "€12/mo · Premium only") : "Free"} avoid={f.mee6.premium} />
              <div className="mt-2 grid gap-2 text-sm text-muted-foreground">
                {f.mee6.quote && (
                  <>
                    <blockquote className="text-foreground">&ldquo;{f.mee6.quote}&rdquo;</blockquote>
                    <p>That&apos;s MEE6&apos;s own description. It doesn&apos;t show what you can configure without paying.</p>
                  </>
                )}
                {f.mee6.note && <p>{f.mee6.note}</p>}
              </div>
            </section>
            <SideNav
              title={sec ? `More in ${sec.title}` : MORE.title}
              links={[
                ...featuresIn(data, f.section).filter((o) => o !== f).map((o) => ({ href: featurePath(o), label: o.title })),
                { href: "/mee6-plugin-replacements", label: "All plugins" },
              ]}
            />
          </div>
        }
      >
        <div className="divide-y border-y md:border-t-0">
          {f.entries.length === 0 && <p className="py-7 text-muted-foreground md:pt-0">We&apos;re still choosing bots for this one.</p>}
          {f.entries.map((e) => {
            const avoid = e.verdict === "avoid";
            return (
              <section key={e.id} id={e.id} className="scroll-mt-14 py-7 md:first:pt-0">
                <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
                  <Logo src={e.logo} name={e.name} size={48} />
                  <div className="min-w-0 flex-1">
                    <h2 className="flex flex-wrap items-center gap-2 text-xl leading-tight font-bold tracking-tight">
                      {e.name}
                      {avoid && <Badge variant="destructive">Avoid</Badge>}
                    </h2>
                    <Price price={e.price} avoid={avoid} />
                  </div>
                  {e.url && (
                    <ButtonLink href={e.url} variant={avoid ? "outline" : "default"} size="lg" className="px-3.5">
                      Visit<span className="sr-only"> {e.name}</span> <ExternalLinkIcon data-icon="inline-end" />
                    </ButtonLink>
                  )}
                </div>
                <Carousel images={e.images} label={`${e.name} screenshots`} />
                <Prose md={e.body} className="max-w-[68ch]" />
              </section>
            );
          })}
        </div>
      </Split>
      <Cta feature={f.slug} />
    </Shell>
  );
}
