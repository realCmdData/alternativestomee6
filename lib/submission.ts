export type Submission = {
  name: string;
  url: string;
  feature: string;
  price: string;
  why: string;
  // GitHub login, proven by signing in. Only this one is ever @mentioned; anonymous suggestions have none.
  github?: string;
  // Free-text name on older suggestions.
  submitter?: string;
  // Added later: older suggestions don't have these.
  affiliated?: boolean;
  affiliation?: string;
  openSource?: boolean;
  repo?: string;
};

export const dataBlock = (s: Submission) => `<!-- submission-data ${Buffer.from(JSON.stringify(s)).toString("base64")} -->`;

/** Reads the data block of a suggestion issue. The last one wins: the free-text fields above it could contain a fake. */
export function parseSubmission(body: string | null | undefined): Submission | null {
  const m = [...(body ?? "").matchAll(/<!-- submission-data ([A-Za-z0-9+/=]+) -->/g)].at(-1);
  if (!m) return null;
  try {
    const s = JSON.parse(Buffer.from(m[1], "base64").toString("utf8")) as Submission;
    if (s.github && !/^[A-Za-z0-9-]{1,39}$/.test(s.github)) delete s.github;
    return s;
  } catch {
    return null;
  }
}
