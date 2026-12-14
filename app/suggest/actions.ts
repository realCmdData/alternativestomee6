"use server";
import { createSubmission } from "@/lib/github";

export type SuggestState = { ok?: boolean; error?: string };

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

export async function suggest(_: SuggestState, form: FormData): Promise<SuggestState> {
  // Bots fill the hidden field or submit instantly; people do neither.
  if (clean(form.get("company"), 100)) return { ok: true };
  if (Date.now() - Number(form.get("t")) < 3000) return { error: "That was quick. Please wait a moment and send it again." };

  const s = {
    name: clean(form.get("name"), 80),
    url: clean(form.get("url"), 300),
    feature: clean(form.get("feature"), 80),
    price: clean(form.get("price"), 120),
    why: clean(form.get("why"), 2000),
    submitter: clean(form.get("submitter"), 60),
  };
  if (!s.name || !s.feature || s.why.length < 20) return { error: "Please fill in the bot's name, what it replaces, and a sentence or two on why." };
  if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(s.url)) return { error: "The website needs to be a full https:// link." };

  try {
    await createSubmission(s);
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "Something went wrong on our side. Please try again, or post it in our Discord." };
  }
}
