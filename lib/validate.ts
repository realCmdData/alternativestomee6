import type { SiteData } from "./data";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SECTION_SLUGS = ["essentials", "server-management", "utilities"];
const isStr = (v: unknown, max = 5000): v is string => typeof v === "string" && v.length <= max;
const isUrl = (v: unknown) => isStr(v, 500) && (v === "" || /^https:\/\/[^\s]+$/.test(v));
const isImgSrc = (v: unknown) => isStr(v, 500) && /^(\/(showcase|logos)\/[\w.-]+|https:\/\/[^\s]+)$/.test(v);

// Returns a list of problems; empty means the data is safe to commit and build.
export function validate(d: unknown): string[] {
  const errs: string[] = [];
  const need = (ok: boolean, msg: string) => ok || errs.push(msg);
  const data = d as SiteData;
  if (!data || !Array.isArray(data.allInOne) || !Array.isArray(data.features)) return ["Data must have allInOne and features lists."];

  const imgs = (list: unknown, where: string) => {
    if (!Array.isArray(list)) return void errs.push(`${where}: images must be a list.`);
    list.forEach((s, i) => {
      need(isImgSrc(s?.src), `${where}: image ${i + 1} has an invalid path.`);
      need(isStr(s?.alt, 300) && s.alt.trim() !== "", `${where}: image ${i + 1} needs alt text.`);
    });
  };

  const botSlugs = new Set<string>();
  data.allInOne.forEach((b, i) => {
    const w = `All-in-one #${i + 1} (${b?.name || "unnamed"})`;
    need(isStr(b?.slug, 80) && SLUG.test(b.slug), `${w}: slug must be lowercase-with-dashes.`);
    need(!botSlugs.has(b?.slug), `${w}: slug "${b?.slug}" is used twice.`);
    botSlugs.add(b?.slug);
    need(isStr(b?.name, 80) && b.name.trim() !== "", `${w}: name is required.`);
    need(isUrl(b?.url) && b.url !== "", `${w}: website must be an https:// link.`);
    need(b?.logo === undefined || isImgSrc(b.logo), `${w}: logo has an invalid path.`);
    for (const k of ["price", "tagline", "overview", "bestFor", "pricing"] as const) need(isStr(b?.[k]), `${w}: ${k} must be text.`);
    imgs(b?.images, w);
  });

  const featSlugs = new Set<string>();
  data.features.forEach((f, i) => {
    const w = `Feature #${i + 1} (${f?.title || "untitled"})`;
    need(isStr(f?.slug, 80) && SLUG.test(f.slug), `${w}: slug must be lowercase-with-dashes.`);
    need(!featSlugs.has(f?.slug), `${w}: slug "${f?.slug}" is used twice.`);
    featSlugs.add(f?.slug);
    need(isStr(f?.title, 80) && f.title.trim() !== "", `${w}: title is required.`);
    need(f?.section === null || SECTION_SLUGS.includes(f?.section as string), `${w}: unknown section.`);
    need(typeof f?.mee6?.premium === "boolean", `${w}: MEE6 premium flag missing.`);
    need(f?.mee6?.price === undefined || isStr(f.mee6.price, 40), `${w}: MEE6 price too long.`);
    need(f?.mee6?.quote === undefined || isStr(f.mee6.quote, 500), `${w}: MEE6 quote too long.`);
    need(f?.mee6?.note === undefined || isStr(f.mee6.note, 1000), `${w}: MEE6 note too long.`);
    if (!Array.isArray(f?.entries)) return void errs.push(`${w}: entries must be a list.`);
    const ids = new Set<string>();
    f.entries.forEach((e, j) => {
      const we = `${w} → ${e?.name || `entry ${j + 1}`}`;
      need(isStr(e?.id, 80) && SLUG.test(e.id) && !ids.has(e.id), `${we}: id must be unique lowercase-with-dashes.`);
      ids.add(e?.id);
      need(isStr(e?.name, 80) && e.name.trim() !== "", `${we}: name is required.`);
      need(isUrl(e?.url), `${we}: website must be an https:// link or empty.`);
      need(e?.logo === undefined || isImgSrc(e.logo), `${we}: logo has an invalid path.`);
      need(isStr(e?.price, 120), `${we}: price must be short text.`);
      need(isStr(e?.body) && e.body.trim() !== "", `${we}: description is required.`);
      need(e?.verdict === undefined || e.verdict === "avoid", `${we}: unknown verdict.`);
      imgs(e?.images, we);
    });
  });
  return errs;
}
