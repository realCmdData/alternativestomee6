import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { SiteData } from "./data";
import { dataBlock, readSubmission, type Submission } from "./submission";

// With GITHUB_TOKEN set, the repo is the database: edits become commits, submissions become issues.
// Without it (local dev), the same calls read and write files on disk.
const TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPO ?? "realCmdData/alternativestomee6";
const BRANCH = process.env.GITHUB_BRANCH ?? "main";
const DATA_PATH = "content/data.json";
const LOCAL_SUBS = path.join(process.cwd(), ".local", "submissions.json");

export class ConflictError extends Error {}

const blobSha = (text: string) =>
  createHash("sha1").update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest("hex");
const serialize = (d: SiteData) => JSON.stringify(d, null, 2) + "\n";

async function gh<T = any>(route: string, init: RequestInit = {}, token = TOKEN): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${REPO}${route}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!res.ok) {
    const err = new Error(`GitHub ${init.method ?? "GET"} ${route} failed: ${res.status} ${await res.text()}`);
    if (res.status === 409 || res.status === 422) throw Object.assign(err, { status: res.status });
    throw err;
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export async function readData(): Promise<{ data: SiteData; sha: string }> {
  if (!TOKEN) {
    const text = await fs.readFile(path.join(process.cwd(), DATA_PATH), "utf8");
    return { data: JSON.parse(text), sha: blobSha(text) };
  }
  const file = await gh(`/contents/${DATA_PATH}?ref=${BRANCH}`);
  return { data: JSON.parse(Buffer.from(file.content, "base64").toString("utf8")), sha: file.sha };
}

export const CONTENT_TAG = "content";

/** What the public pages show. Saving in /admin refreshes it at once; edits made straight on GitHub show up within 5 minutes. */
export const getData = cache(
  TOKEN
    ? unstable_cache(async () => (await readData()).data, ["content", process.env.VERCEL_GIT_COMMIT_SHA ?? ""], { tags: [CONTENT_TAG], revalidate: 300 })
    : async () => (await readData()).data,
);

/** GitHub can serve the old file for a moment after a commit. Wait for the new one so the old one isn't cached again. */
export async function waitForData(sha: string) {
  for (let i = 0; i < 6; i++) {
    if ((await readData().catch(() => null))?.sha === sha) return;
    await new Promise((r) => setTimeout(r, 500));
  }
}

/** An uploaded image, for the time between saving it and the next deployment that includes it. */
export async function readImage(file: string): Promise<Buffer<ArrayBuffer> | null> {
  if (!TOKEN) return null;
  const list: { name: string; sha: string }[] = await gh(`/contents/public/showcase?ref=${BRANCH}`);
  const found = list.find((f) => f.name === file);
  return found ? Buffer.from((await gh(`/git/blobs/${found.sha}`)).content, "base64") : null;
}

/** Stores an image as a git blob now; it becomes part of the next commit. */
export async function uploadImage(base64: string, ext: string, name: string) {
  const file = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}-${randomBytes(3).toString("hex")}.${ext}`;
  const repoPath = `public/showcase/${file}`;
  if (!TOKEN) {
    await fs.writeFile(path.join(process.cwd(), repoPath), Buffer.from(base64, "base64"));
    return { src: `/showcase/${file}`, repoPath, blob: "local" };
  }
  const blob = await gh("/git/blobs", { method: "POST", body: JSON.stringify({ content: base64, encoding: "base64" }) });
  return { src: `/showcase/${file}`, repoPath, blob: blob.sha as string };
}

export async function commitData(opts: {
  data: SiteData;
  expectedSha: string;
  images: { repoPath: string; blob: string }[];
  message: string;
}): Promise<string> {
  const text = serialize(opts.data);
  if (!TOKEN) {
    const current = await readData();
    if (current.sha !== opts.expectedSha) throw new ConflictError();
    await fs.writeFile(path.join(process.cwd(), DATA_PATH), text);
    return blobSha(text);
  }
  const ref = await gh(`/git/ref/heads/${BRANCH}`);
  const head = await gh(`/git/commits/${ref.object.sha}`);
  const current = await gh(`/contents/${DATA_PATH}?ref=${ref.object.sha}`);
  if (current.sha !== opts.expectedSha) throw new ConflictError();
  const tree = await gh("/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: head.tree.sha,
      tree: [
        { path: DATA_PATH, mode: "100644", type: "blob", content: text },
        ...opts.images.map((i) => ({ path: i.repoPath, mode: "100644", type: "blob", sha: i.blob })),
      ],
    }),
  });
  const commit = await gh("/git/commits", {
    method: "POST",
    body: JSON.stringify({ message: opts.message, tree: tree.sha, parents: [ref.object.sha] }),
  });
  try {
    await gh(`/git/refs/heads/${BRANCH}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha }) });
  } catch (e: any) {
    if (e.status === 422) throw new ConflictError(); // someone pushed in between
    throw e;
  }
  return blobSha(text);
}

/* ---------- Submissions (GitHub issues labelled "submission") ---------- */

export type OpenSubmission = Submission & { number: number; createdAt: string; link: string };

/** With the suggester's token the issue is theirs: they are its author and GitHub keeps them posted. */
export async function createSubmission(s: Submission, userToken?: string) {
  const body = [
    `**Bot:** ${s.name}`,
    `**Website:** ${s.url}`,
    `**Replaces:** ${s.feature}`,
    `**Pricing:** ${s.price || "not given"}`,
    `**Suggested by:** ${s.github ? `@${s.github}` : "anonymous"}`,
    `**Connected to the bot:** ${s.affiliated ? `Yes${s.affiliation ? ` (${s.affiliation})` : ""}` : "No"}`,
    `**Open source:** ${s.openSource ? `Yes, ${s.repo}` : "No"}`,
    "",
    "**Why it belongs on the list**",
    "",
    s.why,
    "",
    dataBlock(s),
  ].join("\n");
  if (!TOKEN) {
    const list: OpenSubmission[] = JSON.parse(await fs.readFile(LOCAL_SUBS, "utf8").catch(() => "[]"));
    list.push({ ...s, number: Date.now(), createdAt: new Date().toISOString(), link: "#" });
    await fs.mkdir(path.dirname(LOCAL_SUBS), { recursive: true });
    return fs.writeFile(LOCAL_SUBS, JSON.stringify(list, null, 2));
  }
  const issue = { title: `Bot suggestion: ${s.name}`, body };
  const labels = ["submission"];
  if (!userToken) return gh("/issues", { method: "POST", body: JSON.stringify({ ...issue, labels }) });
  const { number } = await gh("/issues", { method: "POST", body: JSON.stringify(issue) }, userToken);
  // GitHub silently drops labels set by people without write access, so ours adds it.
  await gh(`/issues/${number}/labels`, { method: "POST", body: JSON.stringify({ labels }) });
}

export async function listSubmissions(): Promise<OpenSubmission[]> {
  if (!TOKEN) return JSON.parse(await fs.readFile(LOCAL_SUBS, "utf8").catch(() => "[]"));
  const issues: any[] = await gh("/issues?labels=submission&state=open&per_page=100");
  return issues.flatMap((i) => {
    const s = readSubmission(i);
    return s ? [{ ...s, number: i.number, createdAt: i.created_at, link: i.html_url }] : [];
  });
}

export async function closeSubmission(number: number, comment: string, accepted: boolean) {
  if (!TOKEN) {
    const list: OpenSubmission[] = JSON.parse(await fs.readFile(LOCAL_SUBS, "utf8").catch(() => "[]"));
    return fs.writeFile(LOCAL_SUBS, JSON.stringify(list.filter((s) => s.number !== number), null, 2));
  }
  // The mention is what notifies a signed-in suggester.
  const login = readSubmission(await gh(`/issues/${number}`))?.github;
  await gh(`/issues/${number}/comments`, { method: "POST", body: JSON.stringify({ body: login ? `@${login} ${comment}` : comment }) });
  await gh(`/issues/${number}`, {
    method: "PATCH",
    body: JSON.stringify({ state: "closed", state_reason: accepted ? "completed" : "not_planned" }),
  });
}
