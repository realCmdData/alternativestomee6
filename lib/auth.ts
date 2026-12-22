import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "atm_session";
export const STATE_COOKIE = "atm_oauth_state";
// Who is sending a suggestion. Grants nothing: admin access only reads SESSION_COOKIE and checks the allowlist.
export const SUGGESTER_COOKIE = "atm_suggester";
const WEEK = 60 * 60 * 24 * 7;

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  return s;
};
const mac = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function sign(login: string) {
  const payload = Buffer.from(JSON.stringify({ login, exp: Math.floor(Date.now() / 1000) + WEEK })).toString("base64url");
  return `${payload}.${mac(payload)}`;
}

/** The GitHub login in a token we signed, admin or not. */
export function signedLogin(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(mac(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const { login, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
  return exp > Date.now() / 1000 ? login : null;
}

export function verify(token: string | undefined) {
  const login = signedLogin(token);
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
