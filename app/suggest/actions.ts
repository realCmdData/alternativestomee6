"use server";
import { cookies } from "next/headers";
import { SUGGESTER_COOKIE, signedLogin } from "@/lib/auth";
import { createSubmission } from "@/lib/github";

export type SuggestState = { ok?: boolean; notify?: boolean; error?: string };

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const isLink = (v: string) => /^https:\/\/[^\s]+\.[^\s]+$/.test(v);

// hCaptcha is on once both keys are set (with only one, the widget can't work and nobody could submit).
// When on it fails closed: no token, or no answer from hCaptcha, means no submission.
async function captchaOk(token: string) {
  const secret = process.env.HCAPTCHA_SECRET;
  const sitekey = process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY;
  if (!secret || !sitekey) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://api.hcaptcha.com/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, sitekey }),
    });
    return (await res.json()).success === true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

export async function suggest(_: SuggestState, form: FormData): Promise<SuggestState> {
  // Bots fill the hidden field or submit instantly; people do neither.
  if (clean(form.get("company"), 100)) return { ok: true };
  if (Date.now() - Number(form.get("t")) < 3000) return { error: "That was quick. Please wait a moment and send it again." };

  const affiliated = clean(form.get("affiliated"), 3) === "yes";
  const openSource = clean(form.get("openSource"), 3) === "yes";
  const s = {
    name: clean(form.get("name"), 80),
    url: clean(form.get("url"), 300),
    feature: clean(form.get("feature"), 80),
    price: clean(form.get("price"), 120),
    why: clean(form.get("why"), 2000),
    github: "",
    affiliated,
    affiliation: affiliated ? clean(form.get("affiliation"), 200) : "",
    openSource,
    repo: openSource ? clean(form.get("repo"), 300) : "",
  };
  if (!s.name || !s.feature || s.why.length < 20) return { error: "Please fill in the bot's name, what it replaces, and a sentence or two on why." };
  if (!isLink(s.url)) return { error: "The website needs to be a full https:// link." };
  if (!["yes", "no"].includes(String(form.get("affiliated"))) || !["yes", "no"].includes(String(form.get("openSource"))))
    return { error: "Please answer whether you're connected to the bot and whether it's open source." };
  if (openSource && !isLink(s.repo)) return { error: "Please add a full https:// link to the source code." };
  // The login comes from the signed cookie, never from the form.
  if (form.get("signedIn") && !form.get("anonymous")) {
    s.github = signedLogin(SUGGESTER_COOKIE, (await cookies()).get(SUGGESTER_COOKIE)?.value) ?? "";
    // Don't quietly send it anonymously: they expect to hear back.
    if (!s.github) return { error: "Your GitHub sign-in expired. Sign in again in a new tab and then send this, or choose to stay anonymous." };
  }
  if (!(await captchaOk(clean(form.get("h-captcha-response"), 8000)))) return { error: "Please complete the captcha and send it again." };

  try {
    await createSubmission(s);
    return { ok: true, notify: !!s.github };
  } catch (e) {
    console.error(e);
    return { error: "Something went wrong on our side. Please try again, or post it in our Discord." };
  }
}
