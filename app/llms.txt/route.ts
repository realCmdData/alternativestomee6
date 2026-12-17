import { SECTIONS, SITE, featureDescription, featurePath } from "@/lib/data";
import { getData } from "@/lib/github";

export const dynamic = "force-static";

// Plain-text index for AI assistants, kept from the GitBook days.
export async function GET() {
  const data = await getData();
  const lines = [
    `# ${SITE.name}`,
    "",
    "> Free and fairer Discord bots that replace MEE6, as a whole or one plugin at a time.",
    "",
    "## All-in-one replacements",
    ...data.allInOne.map((b) => `- [${b.name}](${SITE.url}/all-in-one-replacements/${b.slug}): ${b.tagline} Price: ${b.price}.`),
    "",
    "## MEE6 plugin replacements",
    ...data.features.map((f) => {
      const sec = SECTIONS.find((s) => s.slug === f.section);
      return `- [${f.title}](${SITE.url}${featurePath(f)})${sec ? ` (${sec.title})` : ""}: ${featureDescription(f)}`;
    }),
    "",
    "## Other",
    `- [Moving off MEE6](${SITE.url}/resources-and-help-for-transitioning): exporting MEE6 leveling data.`,
    `- [Suggest a bot](${SITE.url}/suggest)`,
    `- [Discord server](${SITE.discord})`,
  ];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
