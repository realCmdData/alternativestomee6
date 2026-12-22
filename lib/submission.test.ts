import assert from "node:assert/strict";
import { test } from "node:test";
import { dataBlock, parseSubmission, type Submission } from "./submission.ts";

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
