import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Crumbs, Logo, Page, PageHead, Price, Prose } from "@/components/bits";
import Cta from "@/components/Cta";
import { listNames } from "@/lib/data";
import { getData } from "@/lib/github";

export const generateMetadata = async (): Promise<Metadata> => ({
  title: "All-in-one MEE6 replacements",
  description: `${listNames((await getData()).allInOne.map((b) => b.name))} each cover most of what MEE6 does. Compare what they're good at and what they cost.`,
  alternates: { canonical: "/all-in-one-replacements" },
});

export default async function AllInOne() {
  const data = await getData();
  return (
    <Page>
      <Crumbs path="/all-in-one-replacements" items={[{ href: "/", label: "Home" }, { label: "All-in-one bots" }]} />
      <PageHead title="All-in-one replacements">
        These bots cover most of what MEE6 does, so for most servers they&apos;re a drop-in replacement. If you only need one feature,{" "}
        <Link href="/" className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">search by plugin</Link>{" "}
        instead.
      </PageHead>
      {/* Subgrid lines the rows up across the columns, so the bots compare at a glance. */}
      <ul className="mt-10 grid border-t max-md:divide-y md:grid-cols-3 md:gap-x-10">
        {data.allInOne.map((b) => (
          <li key={b.slug} className="grid content-start gap-y-5 py-8 md:row-span-4 md:grid-rows-subgrid">
            <div className="flex items-center gap-4">
              <Logo src={b.logo} name={b.name} size={48} />
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  <Link href={`/all-in-one-replacements/${b.slug}`} className="hover:underline hover:underline-offset-4">{b.name}</Link>
                </h2>
                <Price price={b.price} />
              </div>
            </div>
            <p className="font-medium">{b.tagline}</p>
            <Prose md={b.bestFor} className="text-muted-foreground" />
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={`/all-in-one-replacements/${b.slug}`} size="lg" className="px-3.5">Read the review</ButtonLink>
              <ButtonLink href={b.url} variant="outline" size="lg" className="px-3.5">Visit {b.name}</ButtonLink>
            </div>
          </li>
        ))}
      </ul>
      <Cta />
    </Page>
  );
}
