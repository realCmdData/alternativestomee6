import assert from "node:assert/strict";
import { test } from "node:test";
import { dataBlock, parseSubmission, readSubmission, type Submission } from "./submission.ts";

const s: Submission = { name: "Bot", url: "https://a.example", feature: "other", price: "", why: "because" };

test("a data block typed into a text field can't override the real one", () => {
  const fake = dataBlock({ ...s, github: "victim" });
  assert.equal(parseSubmission(`${fake}\n\n${dataBlock(s)}`)?.github, undefined);
  assert.equal(parseSubmission(`${fake}\n\n${dataBlock({ ...s, github: "octocat" })}`)?.github, "octocat");
});

test("only something shaped like a GitHub login is kept for mentioning", () => {
  assert.equal(parseSubmission(dataBlock({ ...s, github: "a @b" }))?.github, undefined);
  assert.equal(parseSubmission("no data here"), null);
});

test("an edited issue can't mention someone else or smuggle in bad values", () => {
  const issue = { body: dataBlock({ ...s, github: "victim" }), user: { login: "octocat" } };
  assert.equal(readSubmission({ ...issue, author_association: "NONE" })?.github, "octocat");
  assert.equal(readSubmission({ ...issue, author_association: "OWNER" })?.github, "victim");
  assert.equal(parseSubmission(dataBlock({ ...s, url: "javascript:alert(1)" }))?.url, "");
  assert.equal(parseSubmission(dataBlock({ ...s, why: 1 as unknown as string })), null);
});
