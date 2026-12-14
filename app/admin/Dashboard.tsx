"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { MORE, SECTIONS, featurePath, type Bot, type Entry, type Feature, type Shot, type SiteData } from "@/lib/data";
import type { OpenSubmission } from "@/lib/github";
import { validate } from "@/lib/validate";
import { decline, save, upload } from "./actions";

type Tab = "features" | "bots" | "submissions";
type Pending = { repoPath: string; blob: string };

const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
const unique = (base: string, taken: string[]) => {
  let s = slugify(base), n = 2;
  while (taken.includes(s)) s = `${slugify(base)}-${n++}`;
  return s;
};
const move = <T,>(list: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
};

const blobToB64 = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1]);
    r.onerror = rej;
    r.readAsDataURL(b);
  });

// Downscale (1800px for screenshots, 256px for logos) and re-encode as WebP so uploads stay small. GIFs keep their animation.
async function prepare(file: File, max: number) {
  if (file.type === "image/gif") return { base64: await blobToB64(file), type: file.type };
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.88));
  return { base64: await blobToB64(blob ?? file), type: blob ? "image/webp" : file.type };
}

export default function Dashboard({ initial, sha: initialSha, submissions, who }: { initial: SiteData; sha: string; submissions: OpenSubmission[]; who: string }) {
  const [data, setData] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [sha, setSha] = useState(initialSha);
  const [tab, setTab] = useState<Tab>("features");
  const [sel, setSel] = useState(0);
  const [openEntry, setOpenEntry] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [closeOnSave, setCloseOnSave] = useState<number[]>([]);
  const [subs, setSubs] = useState(submissions);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string; list?: string[] } | null>(null);

  const dirty = useMemo(() => JSON.stringify(data) !== JSON.stringify(baseline), [data, baseline]);
  const problems = useMemo(() => validate(data), [data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (msg?.kind !== "ok") return;
    const t = setTimeout(() => setMsg(null), 7000);
    return () => clearTimeout(t);
  }, [msg]);

  const edit = (fn: (d: SiteData) => void) =>
    setData((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });

  const summary = () => {
    const changed = (a: { slug: string }[], b: { slug: string }[], label: (x: any) => string) => {
      const out: string[] = [];
      a.forEach((x) => {
        const old = b.find((y) => y.slug === x.slug);
        if (!old) out.push(`add ${label(x)}`);
        else if (JSON.stringify(old) !== JSON.stringify(x)) out.push(`update ${label(x)}`);
      });
      b.forEach((y) => !a.some((x) => x.slug === y.slug) && out.push(`remove ${label(y)}`));
      return out;
    };
    const parts = [
      ...changed(data.features, baseline.features, (f: Feature) => f.title),
      ...changed(data.allInOne, baseline.allInOne, (b: Bot) => `${b.name} (all-in-one)`),
    ];
    if (!parts.length) return "Reorder content";
    const s = parts.join(", ");
    return s[0].toUpperCase() + s.slice(1);
  };

  async function onSave() {
    if (problems.length) return setMsg({ kind: "err", text: "Fix these before saving:", list: problems });
    setSaving(true);
    setMsg(null);
    const res = await save(data, sha, pending, summary(), closeOnSave).catch(() => ({ ok: false as const, error: "Couldn't reach the server. Check your connection and try again." }));
    setSaving(false);
    if (res.ok) {
      setSha(res.sha);
      setBaseline(data);
      setPending([]);
      setCloseOnSave([]);
      setMsg({ kind: "ok", text: "Saved to GitHub. The live site updates in about a minute, once Vercel finishes deploying." });
    } else setMsg({ kind: "err", text: res.error, list: "problems" in res ? res.problems : undefined });
  }

  const onUpload = async (file: File, name: string, max = 1800): Promise<Shot | null> => {
    try {
      const { base64, type } = await prepare(file, max);
      const res = await upload(base64, type, name);
      if (!res.ok) {
        setMsg({ kind: "err", text: res.error });
        return null;
      }
      setPending((p) => [...p, { repoPath: res.repoPath, blob: res.blob }]);
      setPreviews((p) => ({ ...p, [res.src]: URL.createObjectURL(file) }));
      return { src: res.src, alt: "" };
    } catch {
      setMsg({ kind: "err", text: "Couldn't read that image." });
      return null;
    }
  };

  const items = tab === "features" ? data.features.map((f) => ({ key: f.slug, label: f.title, sub: `${f.entries.length} ${f.entries.length === 1 ? "alternative" : "alternatives"}` })) : data.allInOne.map((b) => ({ key: b.slug, label: b.name, sub: b.price }));
  const safeSel = Math.min(sel, items.length - 1);

  function addItem() {
    if (tab === "features") {
      edit((d) => {
        d.features.push({ slug: unique("new-feature", d.features.map((f) => f.slug)), title: "New feature", section: null, mee6: { premium: true }, entries: [] });
      });
      setSel(data.features.length);
    } else {
      edit((d) => {
        d.allInOne.push({ slug: unique("new-bot", d.allInOne.map((b) => b.slug)), name: "New bot", url: "", price: "Free", tagline: "", overview: "", bestFor: "", pricing: "", images: [] });
      });
      setSel(data.allInOne.length);
    }
  }

  function acceptSubmission(s: OpenSubmission, target: string) {
    const body = s.why.trim();
    if (target === "all-in-one") {
      edit((d) => {
        d.allInOne.push({ slug: unique(s.name, d.allInOne.map((b) => b.slug)), name: s.name, url: s.url, price: s.price || "Free", tagline: "", overview: body, bestFor: "", pricing: "", images: [] });
      });
      setTab("bots");
      setSel(data.allInOne.length);
    } else {
      const fi = data.features.findIndex((f) => f.slug === target);
      if (fi < 0) return;
      const id = unique(s.name, data.features[fi].entries.map((e) => e.id));
      edit((d) => {
        d.features[fi].entries.push({ id, name: s.name, url: s.url, price: s.price || "Free", body, images: [] });
      });
      setTab("features");
      setSel(fi);
      setOpenEntry(id);
    }
    setCloseOnSave((c) => [...c, s.number]);
    setSubs((list) => list.filter((x) => x.number !== s.number));
    setMsg({ kind: "ok", text: `${s.name} was added as a draft. Edit it, then Save to publish. The suggestion is closed on GitHub when you save.` });
  }

  return (
    <div className="admin">
      <div className="admin-bar">
        <div className="wrap admin-bar-inner">
          <div className="admin-tabs" role="tablist">
            {([["features", "Features"], ["bots", "All-in-one"], ["submissions", "Suggestions"]] as const).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setSel(0); }}>
                {label}
                {k === "submissions" && subs.length > 0 && <span className="badge">{subs.length}</span>}
              </button>
            ))}
          </div>
          <div className="admin-actions">
            <span className="muted small">{dirty ? "Unsaved changes" : "All changes saved"}</span>
            <button className="btn small" onClick={onSave} disabled={!dirty || saving}>{saving ? "Saving…" : "Save"}</button>
            <form action="/api/auth/logout" method="post">
              <button className="btn small secondary" title={`Signed in as ${who}`}>Sign out</button>
            </form>
          </div>
        </div>
      </div>

      <div className="wrap">
        {msg && (
          <div className={`notice toast ${msg.kind}`} role={msg.kind === "err" ? "alert" : "status"}>
            {msg.text}
            {msg.list && <ul style={{ margin: "8px 0 0", paddingLeft: 20 }}>{msg.list.map((p) => <li key={p}>{p}</li>)}</ul>}
            <button className="link-btn" onClick={() => setMsg(null)} style={{ marginLeft: 8 }}>Dismiss</button>
          </div>
        )}

        {tab === "submissions" ? (
          <Submissions subs={subs} features={data.features} onAccept={acceptSubmission} onDecline={async (s) => {
            if (!confirm(`Decline "${s.name}"? This closes the suggestion on GitHub.`)) return;
            await decline(s.number);
            setSubs((l) => l.filter((x) => x.number !== s.number));
          }} />
        ) : (
          <div className="admin-grid">
            <aside className="admin-side">
              <ul className="list">
                {items.map((it, i) => (
                  <li key={it.key + i}>
                    <button className={`row side-row${i === safeSel ? " on" : ""}`} onClick={() => { setSel(i); setOpenEntry(null); }}>
                      <span className="t-wrap"><span className="t">{it.label}</span><span className="s">{it.sub}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
              <button className="btn small secondary" style={{ marginTop: 12 }} onClick={addItem}>
                {tab === "features" ? "Add feature" : "Add all-in-one bot"}
              </button>
            </aside>
            <section className="admin-main">
              {tab === "features" && data.features[safeSel] && (
                <FeatureEditor
                  key={safeSel}
                  f={data.features[safeSel]}
                  openEntry={openEntry}
                  setOpenEntry={setOpenEntry}
                  previews={previews}
                  onUpload={onUpload}
                  change={(fn) => edit((d) => fn(d.features[safeSel]))}
                  onMove={(dir) => { edit((d) => move(d.features, safeSel, dir)); setSel(Math.max(0, Math.min(data.features.length - 1, safeSel + dir))); }}
                  onDelete={() => {
                    if (!confirm(`Delete "${data.features[safeSel].title}" and all its alternatives? You can still undo by not saving.`)) return;
                    edit((d) => void d.features.splice(safeSel, 1));
                    setSel(0);
                  }}
                />
              )}
              {tab === "bots" && data.allInOne[safeSel] && (
                <BotEditor
                  key={safeSel}
                  b={data.allInOne[safeSel]}
                  previews={previews}
                  onUpload={onUpload}
                  change={(fn) => edit((d) => fn(d.allInOne[safeSel]))}
                  onMove={(dir) => { edit((d) => move(d.allInOne, safeSel, dir)); setSel(Math.max(0, Math.min(data.allInOne.length - 1, safeSel + dir))); }}
                  onDelete={() => {
                    if (!confirm(`Remove ${data.allInOne[safeSel].name} from the all-in-one list?`)) return;
                    edit((d) => void d.allInOne.splice(safeSel, 1));
                    setSel(0);
                  }}
                />
              )}
              {items.length === 0 && <p className="muted">Nothing here yet.</p>}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Pieces ---------- */

function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`field${wide ? " wide" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

const Text = ({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) => (
  <input className="input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
);
const Area = ({ value, onChange, rows = 6 }: { value: string; onChange: (v: string) => void; rows?: number }) => (
  <textarea className="input" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
);
const MD_HINT = "Blank line starts a new paragraph. **bold**, *italic* and [link text](https://…) work.";

function Toolbar({ onMove, onDelete, view, deleteLabel }: { onMove: (d: number) => void; onDelete: () => void; view?: string; deleteLabel: string }) {
  return (
    <div className="toolbar">
      <button className="btn small secondary" onClick={() => onMove(-1)} aria-label="Move up">↑</button>
      <button className="btn small secondary" onClick={() => onMove(1)} aria-label="Move down">↓</button>
      {view && <a className="btn small secondary" href={view} target="_blank" rel="noopener">View live</a>}
      <button className="btn small danger" onClick={onDelete}>{deleteLabel}</button>
    </div>
  );
}

function Images({ images, onChange, previews, onUpload, name }: { images: Shot[]; onChange: (v: Shot[]) => void; previews: Record<string, string>; onUpload: Upload; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const set = (fn: (l: Shot[]) => void) => { const l = structuredClone(images); fn(l); onChange(l); };
  return (
    <div className="field wide">
      <span className="field-label">Showcase images <span className="muted">(shown as a carousel)</span></span>
      <div className="thumbs">
        {images.map((img, i) => (
          <div className="thumb" key={img.src + i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previews[img.src] ?? img.src} alt="" />
            <input className="input" placeholder="Describe the image (required)" value={img.alt} onChange={(e) => set((l) => void (l[i].alt = e.target.value))} />
            <div className="thumb-ctrls">
              <button className="link-btn" onClick={() => set((l) => move(l, i, -1))} aria-label="Move image left">←</button>
              <button className="link-btn" onClick={() => set((l) => move(l, i, 1))} aria-label="Move image right">→</button>
              <button className="link-btn danger-text" onClick={() => set((l) => void l.splice(i, 1))}>Remove</button>
            </div>
          </div>
        ))}
        <button className="thumb add" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? "Uploading…" : "+ Add image"}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        hidden
        multiple
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          setBusy(true);
          const added: Shot[] = [];
          for (const f of files) {
            const shot = await onUpload(f, name);
            if (shot) added.push(shot);
          }
          setBusy(false);
          if (added.length) onChange([...images, ...added]);
        }}
      />
    </div>
  );
}

type Upload = (f: File, name: string, max?: number) => Promise<Shot | null>;
type EditorProps = { previews: Record<string, string>; onUpload: Upload; onMove: (d: number) => void; onDelete: () => void };

function LogoField({ src, name, previews, onUpload, onChange }: { src?: string; name: string; previews: Record<string, string>; onUpload: Upload; onChange: (v?: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="field">
      <span className="field-label">Logo <span className="muted">(square, shown next to the name)</span></span>
      <div className="toolbar">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="logo" src={previews[src] ?? src} alt="" width={44} height={44} />
        ) : (
          <span className="logo mono" style={{ width: 44, height: 44 }}>{name.trim()[0]?.toUpperCase()}</span>
        )}
        <button className="btn small secondary" onClick={() => input.current?.click()} disabled={busy}>{busy ? "Uploading…" : src ? "Replace" : "Upload"}</button>
        {src && <button className="link-btn danger-text" onClick={() => onChange(undefined)}>Remove</button>}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          const shot = await onUpload(f, `${name || "bot"}-logo`, 256);
          setBusy(false);
          if (shot) onChange(shot.src);
        }}
      />
    </div>
  );
}

function FeatureEditor({ f, change, openEntry, setOpenEntry, previews, onUpload, onMove, onDelete }: EditorProps & { f: Feature; change: (fn: (f: Feature) => void) => void; openEntry: string | null; setOpenEntry: (id: string | null) => void }) {
  const setEntry = (i: number, fn: (e: Entry) => void) => change((x) => fn(x.entries[i]));
  return (
    <>
      <div className="editor-head">
        <h2>{f.title || "Untitled"}</h2>
        <Toolbar onMove={onMove} onDelete={onDelete} view={featurePath(f)} deleteLabel="Delete feature" />
      </div>
      <div className="fields">
        <Field label="Title"><Text value={f.title} onChange={(v) => change((x) => void (x.title = v))} /></Field>
        <Field label="URL slug" hint={`Page: ${featurePath(f)}. Changing it breaks existing links.`}>
          <Text value={f.slug} onChange={(v) => change((x) => void (x.slug = slugify(v)))} />
        </Field>
        <Field label="Section">
          <select className="input" value={f.section ?? ""} onChange={(e) => change((x) => void (x.section = (e.target.value || null) as Feature["section"]))}>
            {SECTIONS.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
            <option value="">{MORE.title}</option>
          </select>
        </Field>
        <Field label="On MEE6">
          <label className="check">
            <input type="checkbox" checked={f.mee6.premium} onChange={(e) => change((x) => void (x.mee6.premium = e.target.checked))} />
            Premium only
          </label>
        </Field>
        <Field label="MEE6's own description (quote)" wide>
          <Text value={f.mee6.quote ?? ""} onChange={(v) => change((x) => void (x.mee6.quote = v || undefined))} />
        </Field>
        <Field label="Note about MEE6" wide>
          <Area rows={2} value={f.mee6.note ?? ""} onChange={(v) => change((x) => void (x.mee6.note = v || undefined))} />
        </Field>
      </div>

      <div className="editor-head" style={{ marginTop: 40 }}>
        <h3>Alternatives</h3>
        <button
          className="btn small"
          onClick={() => {
            const id = unique("new-bot", f.entries.map((e) => e.id));
            change((x) => void x.entries.push({ id, name: "", url: "", price: "Free", body: "", images: [] }));
            setOpenEntry(id);
          }}
        >
          Add alternative
        </button>
      </div>
      {f.entries.length === 0 && <p className="muted">No alternatives yet.</p>}
      {f.entries.map((e, i) => (
        <details key={i} className="entry-card" open={openEntry === e.id} onToggle={(ev) => (ev.currentTarget as HTMLDetailsElement).open ? setOpenEntry(e.id) : openEntry === e.id && setOpenEntry(null)}>
          <summary>
            <span className="t">{i + 1}. {e.name || "Unnamed"}{e.verdict === "avoid" && <span className="chip pay" style={{ marginLeft: 8 }}>Avoid</span>}</span>
            <span className="muted small">{e.price}</span>
          </summary>
          <div className="fields">
            <Field label="Name">
              <Text
                value={e.name}
                onChange={(v) =>
                  change((x) => {
                    const en = x.entries[i];
                    // Keep the page anchor (#id) in step with the name until it's been published under a real name.
                    if (/^new-bot(-\d+)?$/.test(en.id) || en.id === slugify(en.name)) {
                      en.id = unique(v || "new-bot", x.entries.filter((_, j) => j !== i).map((o) => o.id));
                      setOpenEntry(en.id);
                    }
                    en.name = v;
                  })
                }
              />
            </Field>
            <Field label="Website" hint="https:// link. Leave empty for built-in Discord features.">
              <Text type="url" value={e.url} onChange={(v) => setEntry(i, (x) => void (x.url = v.trim()))} placeholder="https://" />
            </Field>
            <Field label="Price" hint="Starts with Free to show a big green Free. Separate paid tiers with ·, e.g. Free · Premium $5/mo">
              <Text value={e.price} onChange={(v) => setEntry(i, (x) => void (x.price = v))} />
            </Field>
            <LogoField src={e.logo} name={e.name} previews={previews} onUpload={onUpload} onChange={(v) => setEntry(i, (x) => { if (v) x.logo = v; else delete x.logo; })} />
            <Field label="Verdict">
              <label className="check">
                <input type="checkbox" checked={e.verdict === "avoid"} onChange={(ev) => setEntry(i, (x) => { if (ev.target.checked) x.verdict = "avoid"; else delete x.verdict; })} />
                Warn people away from this bot
              </label>
            </Field>
            <Field label="Review" hint={MD_HINT} wide>
              <Area rows={9} value={e.body} onChange={(v) => setEntry(i, (x) => void (x.body = v))} />
            </Field>
            <Images images={e.images} name={e.name} previews={previews} onUpload={onUpload} onChange={(v) => setEntry(i, (x) => void (x.images = v))} />
          </div>
          <div className="toolbar" style={{ marginTop: 16 }}>
            <button className="btn small secondary" onClick={() => change((x) => move(x.entries, i, -1))}>Move up</button>
            <button className="btn small secondary" onClick={() => change((x) => move(x.entries, i, 1))}>Move down</button>
            <button className="btn small danger" onClick={() => confirm(`Remove ${e.name || "this alternative"}?`) && change((x) => void x.entries.splice(i, 1))}>Remove</button>
          </div>
        </details>
      ))}
    </>
  );
}

function BotEditor({ b, change, previews, onUpload, onMove, onDelete }: EditorProps & { b: Bot; change: (fn: (b: Bot) => void) => void }) {
  const set = (k: keyof Omit<Bot, "images" | "logo">) => (v: string) => change((x) => void (x[k] = k === "slug" ? slugify(v) : v));
  return (
    <>
      <div className="editor-head">
        <h2>{b.name || "Untitled"}</h2>
        <Toolbar onMove={onMove} onDelete={onDelete} view={`/all-in-one-replacements/${b.slug}`} deleteLabel="Remove bot" />
      </div>
      <div className="fields">
        <Field label="Name"><Text value={b.name} onChange={set("name")} /></Field>
        <Field label="URL slug" hint="Changing it breaks existing links."><Text value={b.slug} onChange={set("slug")} /></Field>
        <Field label="Website"><Text type="url" value={b.url} onChange={set("url")} placeholder="https://" /></Field>
        <Field label="Price" hint="Separate tiers with ·, e.g. Free · Premium from $5/mo"><Text value={b.price} onChange={set("price")} /></Field>
        <LogoField src={b.logo} name={b.name} previews={previews} onUpload={onUpload} onChange={(v) => change((x) => { if (v) x.logo = v; else delete x.logo; })} />
        <Field label="Tagline" hint="One sentence, shown on cards and in search results." wide><Text value={b.tagline} onChange={set("tagline")} /></Field>
        <Field label="Overview" hint={MD_HINT} wide><Area value={b.overview} onChange={set("overview")} /></Field>
        <Field label="Who it's for" wide><Area rows={4} value={b.bestFor} onChange={set("bestFor")} /></Field>
        <Field label="Pricing" wide><Area rows={5} value={b.pricing} onChange={set("pricing")} /></Field>
        <Images images={b.images} name={b.name} previews={previews} onUpload={onUpload} onChange={(v) => change((x) => void (x.images = v))} />
      </div>
    </>
  );
}

function Submissions({ subs, features, onAccept, onDecline }: { subs: OpenSubmission[]; features: Feature[]; onAccept: (s: OpenSubmission, target: string) => void; onDecline: (s: OpenSubmission) => void }) {
  if (!subs.length) return <p className="muted" style={{ padding: "48px 0" }}>No open suggestions. New ones from the public form show up here.</p>;
  return (
    <div className="subs">
      {subs.map((s) => (
        <SubmissionCard key={s.number} s={s} features={features} onAccept={onAccept} onDecline={onDecline} />
      ))}
    </div>
  );
}

function SubmissionCard({ s, features, onAccept, onDecline }: { s: OpenSubmission; features: Feature[]; onAccept: (s: OpenSubmission, target: string) => void; onDecline: (s: OpenSubmission) => void }) {
  const [target, setTarget] = useState(features.some((f) => f.slug === s.feature) || s.feature === "all-in-one" ? s.feature : features[0]?.slug);
  return (
    <article className="entry-card sub">
      <div className="editor-head">
        <h3>{s.name}</h3>
        <span className="muted small">{new Date(s.createdAt).toLocaleDateString()} · {s.submitter || "anonymous"}</span>
      </div>
      <p className="small">
        <a href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a> · {s.price || "No price given"} · suggested for <b>{features.find((f) => f.slug === s.feature)?.title ?? s.feature}</b>
      </p>
      <p className="small">
        {s.affiliated === undefined ? null : s.affiliated ? <b className="danger-text">Connected to the bot{s.affiliation ? `: ${s.affiliation}` : ""}</b> : "Not connected to the bot"}
        {s.openSource !== undefined && <> · {s.openSource && s.repo ? <a href={s.repo} target="_blank" rel="noopener noreferrer">Open source</a> : "Not open source"}</>}
      </p>
      <p style={{ whiteSpace: "pre-wrap" }}>{s.why}</p>
      <div className="toolbar">
        <select className="input" style={{ width: "auto" }} value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Add to">
          <option value="all-in-one">All-in-one list</option>
          {features.map((f) => <option key={f.slug} value={f.slug}>{f.title}</option>)}
        </select>
        <button className="btn small" onClick={() => onAccept(s, target)}>Add as draft</button>
        <button className="btn small danger" onClick={() => onDecline(s)}>Decline</button>
        {s.link !== "#" && <a className="small" href={s.link} target="_blank" rel="noopener">Open on GitHub</a>}
      </div>
    </article>
  );
}
