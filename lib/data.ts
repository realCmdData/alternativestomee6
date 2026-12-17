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
  description:
    "MEE6 charges €12 a month for most of its plugins. Find Discord bots that do leveling, moderation, tickets and reaction roles for free or for less.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://alternativestomee6.com",
  discord: "https://discord.gg/CGDxnTQSTj",
  repo: `https://github.com/${process.env.GITHUB_REPO ?? "realCmdData/alternativestomee6"}`,
};

export const premiumCount = (data: SiteData) => data.features.filter((f) => f.mee6.premium && !f.mee6.price).length;

export const featurePath = (f: Pick<Feature, "slug" | "section">) =>
  `/mee6-plugin-replacements/${f.section ? `${f.section}/` : ""}${f.slug}`;

export const featuresIn = (data: SiteData, section: SectionSlug | null) => data.features.filter((f) => f.section === section);

// en-GB leaves out the comma before "and", like the rest of the site.
export const listNames = (names: string[]) => new Intl.ListFormat("en-GB").format(names);

export function featureDescription(f: Feature) {
  const names = [...new Set(f.entries.filter((e) => e.verdict !== "avoid").map((e) => e.name))];
  if (!names.length) return `We haven't picked a replacement for MEE6's ${f.title} plugin yet. If you know a good bot for it, suggest it.`;
  return f.mee6.premium
    ? `MEE6 charges for ${f.title}. ${listNames(names)} can do it for free or for less. Read our opinion and check prices.`
    : `${listNames(names)} can replace MEE6's ${f.title} plugin. Read our opinion and check prices.`;
}

