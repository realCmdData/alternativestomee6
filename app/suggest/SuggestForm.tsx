"use client";
import { useActionState, useState } from "react";
import { suggest, type SuggestState } from "./actions";

export default function SuggestForm({ options, preset }: { options: { value: string; label: string }[]; preset?: string }) {
  const [state, action, pending] = useActionState<SuggestState, FormData>(suggest, {});
  const [t] = useState(() => Date.now());

  if (state.ok)
    return (
      <div className="notice ok" role="status">
        Thanks, we got it. We review every suggestion, and if it makes the list you&apos;ll see it on the site.
      </div>
    );

  return (
    <form action={action} className="form">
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
        <label htmlFor="submitter">Your Discord or GitHub username <span className="muted">(optional)</span></label>
        <input className="input" id="submitter" name="submitter" maxLength={60} autoComplete="off" />
        <span className="hint">Suggestions are posted publicly on our GitHub, so leave this empty if you&apos;d rather stay anonymous.</span>
      </div>
      {state.error && <div className="notice err" role="alert">{state.error}</div>}
      <div>
        <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : "Send suggestion"}</button>
      </div>
    </form>
  );
}
