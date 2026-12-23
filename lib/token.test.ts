import assert from "node:assert/strict";
import { test } from "node:test";
import { readToken, seal, signToken, unseal } from "./token.ts";

const secret = "test-secret-test-secret-test-secret";

test("a token only works for the cookie it was signed for", () => {
  const token = signToken(secret, "atm_suggester", "octocat", 60);
  assert.equal(readToken(secret, "atm_suggester", token), "octocat");
  assert.equal(readToken(secret, "atm_session", token), null);
});

test("expired and altered tokens are refused", () => {
  assert.equal(readToken(secret, "atm_session", signToken(secret, "atm_session", "octocat", -1)), null);
  assert.equal(readToken(secret, "atm_session", `${signToken(secret, "atm_session", "octocat", 60)}x`), null);
});

test("a sealed value is unreadable, and only opens for its own cookie until it expires", () => {
  const box = seal(secret, "atm_suggester", "gho_secret", 60);
  assert.ok(!Buffer.from(box, "base64url").includes("gho_secret"));
  assert.equal(unseal(secret, "atm_suggester", box), "gho_secret");
  assert.equal(unseal(secret, "atm_session", box), null);
  assert.equal(unseal(secret, "atm_suggester", `x${box.slice(1)}`), null);
  assert.equal(unseal(secret, "atm_suggester", "junk"), null);
  assert.equal(unseal(secret, "atm_suggester", seal(secret, "atm_suggester", "gho_secret", -1)), null);
});
