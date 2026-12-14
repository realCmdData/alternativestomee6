import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { ButtonLink, Crumbs, Logo, PageHead, Price, Prose } from "@/components/bits";
import Cta from "@/components/Cta";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { data } from "@/lib/data";

export const metadata: Metadata = {
  title: "All-in-one MEE6 replacements",
  description: `Bots that replace MEE6 entirely: ${data.allInOne.map((b) => b.name).join(", ")}. What each is best at, who it suits, and what it costs.`,
  alternates: { canonical: "/all-in-one-replacements" },
};

export default function AllInOne() {
  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-5">
        <Crumbs path="/all-in-one-replacements" items={[{ href: "/", label: "Home" }, { label: "All-in-one bots" }]} />
        <PageHead title="All-in-one replacements">
          These bots cover most of what MEE6 does, so for most servers they&apos;re a drop-in replacement. If you only need one
          feature,{" "}
          <Link href="/mee6-plugin-replacements" className="text-foreground underline underline-offset-4">browse by feature</Link> instead.
        </PageHead>
        <div className="grid gap-4">
          {data.allInOne.map((b) => (
            <Card key={b.slug} className="gap-5">
              <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-4 sm:grid-cols-[auto_1fr_auto]">
                <Logo src={b.logo} name={b.name} size={56} className="row-span-2" />
                <CardTitle className="text-2xl font-bold tracking-tight">
                  <Link href={`/all-in-one-replacements/${b.slug}`} className="hover:underline hover:underline-offset-4">{b.name}</Link>
                </CardTitle>
                <CardDescription className="text-base">{b.tagline}</CardDescription>
                <div className="col-span-2 pt-3 sm:col-span-1 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:pt-0">
                  <Price price={b.price} />
                </div>
              </CardHeader>
              <CardContent>
                <Prose md={b.bestFor} className="text-base text-muted-foreground" />
              </CardContent>
              <CardFooter>
                <ButtonLink href={`/all-in-one-replacements/${b.slug}`} variant="outline" size="lg">
                  Full review of {b.name} <ArrowRightIcon data-icon="inline-end" />
                </ButtonLink>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
      <Cta />
    </>
  );
}
