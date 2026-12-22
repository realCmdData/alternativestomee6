import "server-only";
import { cookies } from "next/headers";
import { readToken, signToken } from "./token";

export const SESSION_COOKIE = "atm_session";
export const STATE_COOKIE = "atm_oauth_state";
// Who is sending a suggestion. Grants no admin access: each token only works for the cookie it was signed for.
export const SUGGESTER_COOKIE = "atm_suggester";
const WEEK = 60 * 60 * 24 * 7;

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  return s;
};
export const sign = (cookie: string, login: string, seconds: number) => signToken(secret(), cookie, login, seconds);

/** The GitHub login in a token we signed for this cookie, admin or not. */
export const signedLogin = (cookie: string, token: string | undefined) => (token ? readToken(secret(), cookie, token) : null);

export function verify(token: string | undefined) {
  const login = signedLogin(SESSION_COOKIE, token);
  return login && isAllowed(login) ? login : null;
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
