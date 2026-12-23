import "server-only";
import { cookies } from "next/headers";
import { readToken, seal, signToken, unseal } from "./token";

export const SESSION_COOKIE = "atm_session";
export const STATE_COOKIE = "atm_oauth_state";
// Who is sending a suggestion, and their GitHub token to post it with. Grants no admin access: a value only works for the cookie it was made for.
export const SUGGESTER_COOKIE = "atm_suggester";
const WEEK = 60 * 60 * 24 * 7;

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  return s;
};
export const sign = (cookie: string, login: string, seconds: number) => signToken(secret(), cookie, login, seconds);

export function verify(token: string | undefined) {
  const login = token ? readToken(secret(), SESSION_COOKIE, token) : null;
  return login && isAllowed(login) ? login : null;
}

export type Suggester = { login: string; token: string };

export const sealSuggester = (who: Suggester, seconds: number) => seal(secret(), SUGGESTER_COOKIE, JSON.stringify(who), seconds);

export async function currentSuggester(): Promise<Suggester | null> {
  const box = (await cookies()).get(SUGGESTER_COOKIE)?.value;
  const value = box ? unseal(secret(), SUGGESTER_COOKIE, box) : null;
  return value ? JSON.parse(value) : null;
}

export const isAllowed = (login: string) =>
  (process.env.ADMIN_GITHUB_USERS ?? "realCmdData")
    .split(",")
    .map((u) => u.trim().toLowerCase())
    .includes(login.toLowerCase());

/** Local dev without OAuth configured skips sign-in. Never in production. */
export const devBypass = () => process.env.NODE_ENV !== "production" && !process.env.GITHUB_CLIENT_ID;

export async function currentAdmin(): Promise<string | null> {
  if (devBypass()) return "local-dev";
  return verify((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function requireAdmin() {
  const who = await currentAdmin();
  if (!who) throw new Error("Not signed in.");
  return who;
}

export const cookieOpts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
export { WEEK };
