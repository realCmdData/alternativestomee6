import type { MetadataRoute } from "next";
import { SECTIONS, SITE, data, featurePath } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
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
