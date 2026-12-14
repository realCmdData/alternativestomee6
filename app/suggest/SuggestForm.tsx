"use client";
import Script from "next/script";
import { startTransition, useActionState, useEffect, useState } from "react";
import { suggest, type SuggestState } from "./actions";

declare global {
  interface Window { hcaptcha?: { reset: () => void } }
}

function YesNo({ name, legend, value, onChange }: { name: string; legend: string; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="choices">
        {["yes", "no"].map((v) => (
          <label key={v}>
            <input type="radio" name={name} value={v} required checked={value === v} onChange={() => onChange(v)} />
            {v === "yes" ? "Yes" : "No"}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function SuggestForm({ options, preset, sitekey }: { options: { value: string; label: string }[]; preset?: string; sitekey?: string }) {
  const [state, action, pending] = useActionState<SuggestState, FormData>(suggest, {});
  const [t] = useState(() => Date.now());
  const [affiliated, setAffiliated] = useState("");
  const [openSource, setOpenSource] = useState("");
  // The captcha script is heavy, so it only loads once someone starts filling in the form.
  const [wantCaptcha, setWantCaptcha] = useState(false);

  // A token works once; a rejected submission needs a fresh one.
  useEffect(() => {
    if (state.error) window.hcaptcha?.reset();
  }, [state]);

  if (state.ok)
    return (
      <div className="notice ok" role="status">
        Thanks, we got it. We review every suggestion, and if it makes the list you&apos;ll see it on the site.
      </div>
    );

  return (
    <form
      className="form"
      onFocus={() => setWantCaptcha(true)}
      // Submitting by hand keeps what people typed if the server sends back an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="t" value={t} />
      <div className="hp" aria-hidden="true">
        <label>Company <input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="field">
        <label htmlFor="name">Bot name</label>
        <input className="input" id="name" name="name" required maxLength={80} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="url">Website</label>
        <input className="input" id="url" name="url" type="url" required pattern="https://.+" placeholder="https://" maxLength={300} />
      </div>
      <div className="field">
        <label htmlFor="feature">What does it replace?</label>
        <select id="feature" name="feature" required defaultValue={preset ?? ""}>
          <option value="" disabled>Choose a MEE6 feature</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="price">Pricing</label>
        <input className="input" id="price" name="price" maxLength={120} placeholder="e.g. Free, or Premium $5/mo for extra panels" />
      </div>
      <div className="field">
        <label htmlFor="why">Why should it be on the list?</label>
        <textarea id="why" name="why" required minLength={20} maxLength={2000} />
        <span className="hint">What does it do better than MEE6? What&apos;s free, what&apos;s paid?</span>
      </div>
      <div className="field">
        <YesNo name="affiliated" legend="Are you the bot's owner, or connected to it in any way?" value={affiliated} onChange={setAffiliated} />
        <div className="field reveal" hidden={affiliated !== "yes"}>
          <label htmlFor="affiliation">How are you connected? <span className="muted">(optional)</span></label>
          <input className="input" id="affiliation" name="affiliation" maxLength={200} placeholder="e.g. I'm the developer, or I moderate its support server" />
        </div>
        <span className="hint">That&apos;s fine either way. It helps us review the suggestion fairly.</span>
      </div>
      <div className="field">
        <YesNo name="openSource" legend="Is it open source?" value={openSource} onChange={setOpenSource} />
        <div className="field reveal" hidden={openSource !== "yes"}>
          <label htmlFor="repo">Link to the source code</label>
          <input
            className="input"
            id="repo"
            name="repo"
            type="url"
            pattern="https://.+"
            placeholder="https://github.com/…"
            maxLength={300}
            required={openSource === "yes"}
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="submitter">Your Discord or GitHub username <span className="muted">(optional)</span></label>
        <input className="input" id="submitter" name="submitter" maxLength={60} autoComplete="off" />
        <span className="hint">Suggestions are posted publicly on our GitHub, so leave this empty if you&apos;d rather stay anonymous.</span>
      </div>
      {sitekey && (
        <>
          {wantCaptcha && <Script src="https://js.hcaptcha.com/1/api.js" strategy="afterInteractive" />}
          <div className="h-captcha captcha" data-sitekey={sitekey} />
        </>
      )}
      {state.error && <div className="notice err" role="alert">{state.error}</div>}
      <div>
        <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : "Send suggestion"}</button>
      </div>
    </form>
  );
}
