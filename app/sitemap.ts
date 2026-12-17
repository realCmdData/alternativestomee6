import type { MetadataRoute } from "next";
import { SECTIONS, SITE, featurePath } from "@/lib/data";
import { getData } from "@/lib/github";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getData();
  const paths = [
    "/",
    "/all-in-one-replacements",
    ...data.allInOne.map((b) => `/all-in-one-replacements/${b.slug}`),
    "/mee6-plugin-replacements",
    ...SECTIONS.map((s) => `/mee6-plugin-replacements/${s.slug}`),
    ...data.features.map(featurePath),
    "/resources-and-help-for-transitioning",
    "/suggest",
  ];
  return paths.map((p) => ({ url: `${SITE.url}${p === "/" ? "" : p}`, changeFrequency: "weekly", priority: p === "/" ? 1 : 0.7 }));
}
