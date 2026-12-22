import { createHmac, timingSafeEqual } from "node:crypto";

// The signature covers the cookie's name, so a token made for one cookie is worthless in another.
const mac = (secret: string, cookie: string, payload: string) =>
  createHmac("sha256", secret).update(`${cookie}.${payload}`).digest("base64url");

export function signToken(secret: string, cookie: string, login: string, seconds: number) {
  const payload = Buffer.from(JSON.stringify({ login, exp: Math.floor(Date.now() / 1000) + seconds })).toString("base64url");
  return `${payload}.${mac(secret, cookie, payload)}`;
}

/** The login in an unexpired token signed for this cookie, else null. */
export function readToken(secret: string, cookie: string, token: string): string | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(mac(secret, cookie, payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const { login, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
  return exp > Date.now() / 1000 ? login : null;
}
