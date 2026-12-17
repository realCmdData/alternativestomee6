import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { excerpt, toHtml } from "./markdown.ts";
import { splitPrice } from "./price.ts";
import { matches, searchText } from "./search.ts";
import { validate } from "./validate.ts";
import { FIT, MAX, place, zoomAt } from "./zoom.ts";

const data = JSON.parse(readFileSync(new URL("../content/data.json", import.meta.url), "utf8"));

test("excerpts fit the limit and never cut a word", () => {
  assert.equal(excerpt("One **bold**\n\nline."), "One bold line.");
  assert.equal(excerpt("Fast, simple and free", 14), "Fast, simple…");
  assert.equal(excerpt("Fast, simple and free", 6), "Fast…");
});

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

test("prices split into a headline and details", () => {
  assert.deepEqual(splitPrice("Free · Premium from $5/mo"), { free: true, main: "Free", details: ["Premium from $5/mo"] });
  assert.deepEqual(splitPrice("Free for 25 Actions · €5 for 100"), { free: true, main: "Free", details: ["for 25 Actions", "€5 for 100"] });
  assert.deepEqual(splitPrice("Free, built into Discord"), { free: true, main: "Free", details: ["built into Discord"] });
  assert.deepEqual(splitPrice("Not recommended"), { free: false, main: "Not recommended", details: [] });
});

test("search finds plugins by name, bot and everyday words", () => {
  const mod = searchText("moderator", "Moderator", "Wick");
  for (const q of ["", "  ", "Moderator", "wick", "moderation bot", "ban"]) assert.ok(matches(mod, q), q);
  assert.ok(!matches(mod, "wick leveling"));
  assert.ok(!matches(mod, "ai"));
  assert.ok(matches(searchText("ai-bots", "AI Bots", "Helper.gg"), "ai helper.gg"));
});

test("zooming keeps the spot under the cursor in place and the image on screen", () => {
  const stage = { w: 1000, h: 500 }, img = { w: 2000, h: 1000 };
  assert.deepEqual(zoomAt(FIT, 2, { x: 100, y: 50 }, stage, img), { s: 2, x: -100, y: -50 });
  assert.deepEqual(place({ s: 2, x: 9999, y: -9999 }, stage, img), { s: 2, x: 500, y: -250 });
  assert.equal(zoomAt(FIT, 99, { x: 0, y: 0 }, stage, img).s, MAX);
  const out = zoomAt({ s: 2, x: 500, y: 250 }, 0.5, { x: 0, y: 0 }, stage, img);
  assert.ok(out.s === 1 && Math.abs(out.x) === 0 && Math.abs(out.y) === 0);
});
