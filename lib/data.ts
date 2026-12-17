import raw from "../content/data.json";

export type Shot = { src: string; alt: string };
export type Entry = {
  id: string;
  name: string;
  url: string;
  logo?: string;
  price: string;
  body: string;
  images: Shot[];
  verdict?: "avoid";
};
export type Feature = {
  slug: string;
  title: string;
  section: SectionSlug | null;
  // price: what MEE6 charges when the plugin is sold separately from Premium.
  mee6: { premium: boolean; price?: string; quote?: string; note?: string };
  entries: Entry[];
};
export type Bot = {
  slug: string;
  name: string;
  url: string;
  logo?: string;
  price: string;
  tagline: string;
  overview: string;
  bestFor: string;
  pricing: string;
  images: Shot[];
};
export type SiteData = { allInOne: Bot[]; features: Feature[] };

export const SECTIONS = [
  { slug: "essentials", title: "Essentials", blurb: "The plugins most servers set up first." },
  { slug: "server-management", title: "Server Management", blurb: "Tools for running a server as it grows." },
  { slug: "utilities", title: "Utilities", blurb: "Smaller tools that MEE6 still charges for." },
] as const;
export type SectionSlug = (typeof SECTIONS)[number]["slug"];
export const MORE = { title: "More plugins", blurb: "Everything else MEE6 offers, and what to use instead." };

export const SITE = {
  name: "Alternatives to MEE6",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://alternativestomee6.com",
  discord: "https://discord.gg/CGDxnTQSTj",
  repo: `https://github.com/${process.env.GITHUB_REPO ?? "realCmdData/alternativestomee6-web"}`,
};

export const data = raw as SiteData;

export const premiumCount = data.features.filter((f) => f.mee6.premium && !f.mee6.price).length;

export const featurePath = (f: Pick<Feature, "slug" | "section">) =>
  `/mee6-plugin-replacements/${f.section ? `${f.section}/` : ""}${f.slug}`;

export const featuresIn = (section: SectionSlug | null) => data.features.filter((f) => f.section === section);

export function featureDescription(f: Feature) {
  const names = [...new Set(f.entries.filter((e) => e.verdict !== "avoid").map((e) => e.name))];
  const lead = f.mee6.premium ? `MEE6 charges for ${f.title}.` : `Better options than MEE6's ${f.title} plugin.`;
  if (!names.length) return `${lead} We're still choosing alternatives to recommend.`;
  return `${lead} Free and cheaper alternatives we've tested: ${names.join(", ")}.`;
}

