"use server";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { SiteData } from "@/lib/data";
import { CONTENT_TAG, ConflictError, closeSubmission, commitData, readData, uploadImage, waitForData } from "@/lib/github";
import { validate } from "@/lib/validate";

type Pending = { repoPath: string; blob: string };
export type SaveResult = { ok: true; sha: string } | { ok: false; error: string; conflict?: boolean; problems?: string[] };

export async function save(data: SiteData, sha: string, images: Pending[], summary: string, closeIssues: number[]): Promise<SaveResult> {
  const who = await requireAdmin();
  const problems = validate(data);
  if (problems.length) return { ok: false, error: "Fix these before saving:", problems };
  const used = new Set(JSON.stringify(data).match(/\/showcase\/[\w.-]+/g) ?? []);
  const keep = images.filter((i) => /^public\/showcase\/[\w.-]+$/.test(i.repoPath) && used.has(i.repoPath.slice(6)));
  try {
    const newSha = await commitData({ data, expectedSha: sha, images: keep, message: `${summary.slice(0, 200)}\n\nEdited by ${who} in the admin dashboard.` });
    await waitForData(newSha);
    updateTag(CONTENT_TAG);
    for (const n of closeIssues) await closeSubmission(n, "Thanks! This is now on the site.", true).catch(console.error);
    return { ok: true, sha: newSha };
  } catch (e) {
    if (e instanceof ConflictError)
      return { ok: false, conflict: true, error: "Someone else saved changes since you loaded this page. Copy anything you need, then reload." };
    console.error(e);
    return { ok: false, error: "Saving to GitHub failed. Your changes are still here; try again in a moment." };
  }
}

const TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };

export async function upload(base64: string, type: string, name: string) {
  await requireAdmin();
  const ext = TYPES[type];
  if (!ext) return { ok: false as const, error: "Use a PNG, JPEG, WebP or GIF image." };
  if (base64.length > 3_500_000) return { ok: false as const, error: "That image is over 2.5 MB. Try a smaller one." };
  try {
    return { ok: true as const, ...(await uploadImage(base64, ext, name || "shot")) };
  } catch (e) {
    console.error(e);
    return { ok: false as const, error: "Upload failed. Try again." };
  }
}

export async function decline(issue: number, reason: string) {
  await requireAdmin();
  const why = reason.trim().slice(0, 1000);
  await closeSubmission(issue, `Thanks for the suggestion. We've decided not to add this one for now.${why && `\n\n**Reason:** ${why}`}`, false);
}

export async function reload() {
  await requireAdmin();
  return readData();
}
