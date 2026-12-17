import { getData, readImage } from "@/lib/github";

const TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

// Files in public/showcase are served before this runs, so only images newer than the current deployment get here.
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = TYPES[file.split(".").pop()!];
  // Only look up images the site uses, so made-up names can't use up the GitHub request limit.
  const used = type && JSON.stringify(await getData()).includes(`"/showcase/${file}"`);
  const image = used ? await readImage(file) : null;
  if (!image) return new Response("Not found", { status: 404 });
  // Uploaded names are random and never reused, so this can be cached for good.
  return new Response(image, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" } });
}
