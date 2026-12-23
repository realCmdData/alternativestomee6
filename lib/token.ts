import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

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

// For what the browser has to carry but must not read, like a GitHub token. Bound to the cookie's name, like signToken.
const key = (secret: string) => createHash("sha256").update(secret).digest();

export function seal(secret: string, cookie: string, value: string, seconds: number) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secret), iv).setAAD(Buffer.from(cookie));
  const data = Buffer.concat([cipher.update(JSON.stringify({ value, exp: Math.floor(Date.now() / 1000) + seconds })), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

/** The value in an unexpired box sealed for this cookie, else null. */
export function unseal(secret: string, cookie: string, box: string): string | null {
  const raw = Buffer.from(box, "base64url");
  try {
    const decipher = createDecipheriv("aes-256-gcm", key(secret), raw.subarray(0, 12), { authTagLength: 16 })
      .setAAD(Buffer.from(cookie))
      .setAuthTag(raw.subarray(12, 28));
    const { value, exp } = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString());
    return exp > Date.now() / 1000 ? value : null;
  } catch {
    return null;
  }
}
