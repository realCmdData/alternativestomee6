import Link from "next/link";
import { Logo, Price } from "./bits";
import type { Group } from "./Finder";
import { MORE, SECTIONS, featurePath, featuresIn, type Bot, type Feature, type SectionSlug, type SiteData } from "@/lib/data";
import { splitPrice } from "@/lib/price";
import { searchText } from "@/lib/search";

const row = "-mx-3 flex items-center gap-4 rounded-md px-3 transition-colors hover:bg-muted";

// "€12/mo Free": what MEE6 charges next to what the alternatives cost.
const Cmp = ({ premium, price = "€12/mo", free }: { premium: boolean; price?: string; free: boolean }) => (
  <span className="ml-auto shrink-0 text-sm whitespace-nowrap text-muted-foreground">
    {premium ? (
      <>
        <span className="sr-only">MEE6 charges </span>
        <s className="decoration-pay">{price}</s>
        {free && <b className="ml-2 font-semibold text-free">Free</b>}
      </>
    ) : (
      "Free on MEE6"
    )}
  </span>
);

const picksOf = (f: Feature) => [...new Map(f.entries.filter((e) => e.verdict !== "avoid").map((e) => [e.name, e])).values()];

function FeatureRow({ f }: { f: Feature }) {
  const bots = picksOf(f);
  return (
    <Link href={featurePath(f)} className={`${row} py-3`}>
      <span className="min-w-0 flex-1 sm:grid sm:grid-cols-[2fr_3fr] sm:items-center sm:gap-4">
        <span className="block font-medium">{f.title}</span>
        <span className="flex min-w-0 items-center gap-2.5 text-sm text-muted-foreground">
          <span className="flex shrink-0 gap-1 max-sm:hidden">
            {bots.slice(0, 3).map((e) => <Logo key={e.id} src={e.logo} name={e.name} size={22} />)}
          </span>
          <span className="truncate">{bots.map((e) => e.name).join(", ") || "No picks yet"}</span>
        </span>
      </span>
      <Cmp premium={f.mee6.premium} price={f.mee6.price} free={bots.some((e) => splitPrice(e.price).free)} />
    </Link>
  );
}

const BotRow = ({ b }: { b: Bot }) => (
  <Link href={`/all-in-one-replacements/${b.slug}`} className={`${row} py-3`}>
    <Logo src={b.logo} name={b.name} size={40} />
    <span className="min-w-0 flex-1">
      <span className="block font-medium">{b.name}</span>
      <span className="block text-sm text-muted-foreground">{b.tagline}</span>
      <span className="mt-1 block sm:hidden"><Price price={b.price} /></span>
    </span>
    <span className="shrink-0 max-sm:hidden"><Price price={b.price} /></span>
  </Link>
);

export const botGroup = (data: SiteData, blurb: React.ReactNode): Group => ({
  title: "All-in-one bots",
  blurb,
  items: data.allInOne.map((b) => ({ href: `/all-in-one-replacements/${b.slug}`, text: searchText(b.name, "all-in-one"), row: <BotRow b={b} /> })),
});

const pluginGroup = (data: SiteData, title: string, blurb: string, section: SectionSlug | null): Group => ({
  title,
  blurb,
  items: featuresIn(data, section).map((f) => ({
    href: featurePath(f),
    text: searchText(f.slug, f.title, ...picksOf(f).map((e) => e.name)),
    row: <FeatureRow f={f} />,
  })),
});

export const pluginGroups = (data: SiteData) => [
  ...SECTIONS.map((s) => pluginGroup(data, s.title, s.blurb, s.slug)),
  pluginGroup(data, MORE.title, MORE.blurb, null),
];

export default function FeatureList({ data, section }: { data: SiteData; section: SectionSlug }) {
  return <ul className="divide-y border-y">{featuresIn(data, section).map((f) => <li key={f.slug}><FeatureRow f={f} /></li>)}</ul>;
}
