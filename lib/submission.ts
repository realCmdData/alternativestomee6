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
    // Suggesters can edit their own issue, so nothing in the block can be trusted to have the right shape.
    if ([s.name, s.url, s.feature, s.price, s.why].some((v) => typeof v !== "string")) return null;
    for (const k of ["github", "submitter", "affiliation", "repo"] as const) if (typeof s[k] !== "string") delete s[k];
    for (const k of ["url", "repo"] as const) if (s[k] && !s[k].startsWith("https://")) s[k] = "";
    if (s.github && !/^[A-Za-z0-9-]{1,39}$/.test(s.github)) delete s.github;
    return s;
  } catch {
    return null;
  }
}

/** Only an issue our own side opened may say who to mention. Anyone else's mentions its author, whatever its body says. */
export function readSubmission(issue: { body?: string | null; author_association: string; user: { login: string } }) {
  const s = parseSubmission(issue.body);
  if (s && !["OWNER", "MEMBER", "COLLABORATOR"].includes(issue.author_association)) s.github = issue.user.login;
  return s;
}
