import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { Crumbs, Page, PageHead, Split } from "@/components/bits";
import Cta from "@/components/Cta";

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
    <Page>
      <Crumbs path="/resources-and-help-for-transitioning" items={[{ href: "/", label: "Home" }, { label: "Moving over" }]} />
      <Split
        head={
          <PageHead title="Moving off MEE6">
            The hardest part of switching is usually your members&apos; levels. Here&apos;s how to take them with you.
          </PageHead>
        }
      >
        <h2 className="mb-2 text-xl font-bold tracking-tight">Export your leveling data</h2>
        <p className="max-w-[68ch] leading-relaxed">
          These libraries read your server&apos;s levels from MEE6&apos;s leveling API, so you can move them to another bot.
        </p>
        <ul className="my-6 divide-y border-y">
          {libs.map((l) => (
            <li key={l.name}>
              <a href={l.url} target="_blank" rel="noopener" className="-mx-3 flex items-center gap-4 rounded-md px-3 py-3 transition-colors hover:bg-muted">
                <span className="font-mono text-[0.9375rem]">{l.name}</span>
                <span className="ml-auto text-sm text-muted-foreground">{l.lang}</span>
                <ExternalLinkIcon className="size-4 text-muted-foreground" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <p className="max-w-[68ch] leading-relaxed">
          Some leveling bots can import a MEE6 leaderboard for you. See the{" "}
          <Link href="/mee6-plugin-replacements/essentials/leveling" className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">leveling alternatives</Link>.
        </p>
      </Split>
      <Cta />
    </Page>
  );
}
