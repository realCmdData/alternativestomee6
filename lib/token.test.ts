import assert from "node:assert/strict";
import { test } from "node:test";
import { readToken, signToken } from "./token.ts";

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
