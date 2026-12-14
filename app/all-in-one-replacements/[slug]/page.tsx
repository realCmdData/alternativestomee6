import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon } from "lucide-react";
import Carousel from "@/components/Carousel";
import Cta from "@/components/Cta";
import { ButtonLink, Crumbs, JsonLd, Logo, Price, Prose } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  const path = `/all-in-one-replacements/${b.slug}`;

  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-5">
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
        <header className="pt-6 pb-10">
          <Logo src={b.logo} name={b.name} size={72} />
          <h1 className="mt-6 text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">{b.name}</h1>
          <p className="mt-4 max-w-[46ch] text-lg text-muted-foreground sm:text-xl">{b.tagline}</p>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6 rounded-xl p-5 ring-1 ring-foreground/10">
            <Price price={b.price} />
            <ButtonLink href={b.url} size="lg" className="h-11 px-5 text-base">
              Visit {b.name} <ExternalLinkIcon data-icon="inline-end" />
            </ButtonLink>
          </div>
        </header>
        <Carousel images={b.images} label={`${b.name} screenshots`} />
        <div className="grid gap-10 pt-4">
          {[
            ["Overview", b.overview],
            ["Who it's for", b.bestFor],
            ["Pricing", b.pricing],
          ].map(([h, md]) => (
            <section key={h}>
              <h2 className="mb-3 text-2xl font-bold tracking-tight">{h}</h2>
              <Prose md={md} className="text-[1.0625rem]" />
            </section>
          ))}
          {alsoIn.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-bold tracking-tight">Also recommended for</h2>
              <div className="flex flex-wrap gap-2">
                {alsoIn.map((f) => (
                  <Badge key={f.slug} variant="outline" className="h-8 px-3 text-sm" render={<Link href={featurePath(f)} />}>
                    {f.title}
                  </Badge>
                ))}
              </div>
            </section>
          )}
        </div>
        <Separator className="mt-12" />
        <nav className="grid gap-3 pt-8 sm:grid-cols-2" aria-label="More all-in-one bots">
          {prev && (
            <Link href={`/all-in-one-replacements/${prev.slug}`} className="rounded-xl p-4 ring-1 ring-foreground/10 hover:bg-muted/50">
              <span className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeftIcon className="size-3.5" aria-hidden="true" /> Previous</span>
              <span className="mt-1 block font-medium">{prev.name}</span>
            </Link>
          )}
          {next && (
            <Link href={`/all-in-one-replacements/${next.slug}`} className="rounded-xl p-4 text-right ring-1 ring-foreground/10 hover:bg-muted/50 sm:col-start-2">
              <span className="flex items-center justify-end gap-1 text-sm text-muted-foreground">Next <ArrowRightIcon className="size-3.5" aria-hidden="true" /></span>
              <span className="mt-1 block font-medium">{next.name}</span>
            </Link>
          )}
        </nav>
      </div>
      <Cta />
    </>
  );
}
