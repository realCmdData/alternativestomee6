import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { toHtml } from "./markdown.ts";
import { validate } from "./validate.ts";

const data = JSON.parse(readFileSync(new URL("../content/data.json", import.meta.url), "utf8"));

test("shipped content passes validation", () => {
  assert.deepEqual(validate(data), []);
});

test("validation catches broken edits", () => {
  const bad = structuredClone(data);
  bad.features[0].entries[0].url = "javascript:alert(1)";
  bad.features[1].slug = bad.features[0].slug;
  bad.allInOne[0].images = [{ src: "/showcase/x.png", alt: "" }];
  const errs = validate(bad);
  assert.ok(errs.some((e) => e.includes("https://")));
  assert.ok(errs.some((e) => e.includes("used twice")));
  assert.ok(errs.some((e) => e.includes("alt text")));
});

test("markdown renders the supported subset", () => {
  assert.equal(toHtml("a **b** *c*\n\n[d](/x)"), '<p>a <strong>b</strong> <em>c</em></p><p><a href="/x">d</a></p>');
  assert.match(toHtml("[e](https://e.com)"), /target="_blank" rel="noopener"/);
});

test("markdown never lets HTML or script links through", () => {
  const out = toHtml('<img src=x onerror=alert(1)> [x](javascript:alert(1)) [y](//evil.com) [z](/a"onmouseover="b)');
  assert.ok(!out.includes("<img"));
  assert.ok(!out.includes('href="javascript'));
  assert.ok(!out.includes('href="//'));
  assert.ok(!/href="[^"]*"on/.test(out));
});
