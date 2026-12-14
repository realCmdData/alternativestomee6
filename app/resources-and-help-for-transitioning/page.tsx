import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { Crumbs, PageHead } from "@/components/bits";
import Cta from "@/components/Cta";
import { Badge } from "@/components/ui/badge";
import { Item, ItemActions, ItemContent, ItemGroup, ItemSeparator, ItemTitle } from "@/components/ui/item";

export const metadata: Metadata = {
  title: "Moving off MEE6: export your levels and switch bots",
  description: "Tools for exporting your MEE6 leveling data to another bot, plus where to get help switching your Discord server away from MEE6.",
  alternates: { canonical: "/resources-and-help-for-transitioning" },
};

const libs = [
  { name: "mee6-py-api", lang: "Python", url: "https://github.com/hyperevo/mee6-py-api" },
  { name: "mee6-levels-api", lang: "JavaScript", url: "https://github.com/rjt-rockx/mee6-levels-api" },
];

export default function Resources() {
  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-5">
        <Crumbs path="/resources-and-help-for-transitioning" items={[{ href: "/", label: "Home" }, { label: "Moving over" }]} />
        <PageHead title="Moving off MEE6">
          The hardest part of switching is usually your members&apos; levels. Here&apos;s how to take them with you.
        </PageHead>
        <section className="border-t py-10">
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Export your leveling data</h2>
          <p className="text-[1.0625rem] leading-relaxed">
            These libraries read your server&apos;s levels from MEE6&apos;s leveling API, so you can move them to another bot.
          </p>
          <ItemGroup className="mt-6 gap-0 rounded-xl ring-1 ring-foreground/10">
            {libs.map((l, i) => (
              <Fragment key={l.name}>
                {i > 0 && <ItemSeparator className="my-0" />}
                <Item render={<a href={l.url} target="_blank" rel="noopener" />} className="rounded-none px-4 py-3 first:rounded-t-xl last:rounded-b-xl">
                  <ItemContent>
                    <ItemTitle className="font-mono text-[0.9375rem]">{l.name}</ItemTitle>
                  </ItemContent>
                  <ItemActions>
                    <Badge variant="secondary">{l.lang}</Badge>
                    <ExternalLinkIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                  </ItemActions>
                </Item>
              </Fragment>
            ))}
          </ItemGroup>
          <p className="mt-6 text-[1.0625rem] leading-relaxed">
            Some leveling bots can import a MEE6 leaderboard for you. See the{" "}
            <Link href="/mee6-plugin-replacements/essentials/leveling" className="font-medium underline underline-offset-4">leveling alternatives</Link>.
          </p>
        </section>
      </div>
      <Cta />
    </>
  );
}
