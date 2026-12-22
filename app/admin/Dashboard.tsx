"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ChevronDownIcon, ExternalLinkIcon, ImagePlusIcon, PlusIcon, XIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field as UiField, FieldDescription, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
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
      setMsg({ kind: "ok", text: "Saved. Your changes are live." });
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
    <div className="pb-24">
      <div className="sticky top-14 z-30 border-b bg-background/95 supports-[backdrop-filter]:bg-background/80 supports-[backdrop-filter]:backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2.5">
          <Tabs value={tab} onValueChange={(v) => { setTab(v as Tab); setSel(0); }}>
            <TabsList>
              {([["features", "Features"], ["bots", "All-in-one"], ["submissions", "Suggestions"]] as const).map(([k, label]) => (
                <TabsTrigger key={k} value={k} className="px-3">
                  {label}
                  {k === "submissions" && subs.length > 0 && <Badge className="h-4 min-w-4 px-1 text-[0.6875rem]">{subs.length}</Badge>}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-2">
            <span className="mr-1 text-sm text-muted-foreground">{dirty ? "Unsaved changes" : "All changes saved"}</span>
            <Button onClick={onSave} disabled={!dirty || saving}>{saving ? "Saving…" : "Save"}</Button>
            <form action="/api/auth/logout" method="post">
              <Button type="submit" variant="outline" title={`Signed in as ${who}`}>Sign out</Button>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 pt-6">
        {msg && (
          <Alert variant={msg.kind === "err" ? "destructive" : "default"} role={msg.kind === "err" ? "alert" : "status"} className="mb-6">
            <AlertDescription className="text-foreground">
              {msg.text}
              {msg.list && <ul className="mt-2 list-disc pl-5">{msg.list.map((p) => <li key={p}>{p}</li>)}</ul>}
            </AlertDescription>
            <Button variant="ghost" size="icon-sm" className="absolute top-2 right-2" onClick={() => setMsg(null)} aria-label="Dismiss"><XIcon /></Button>
          </Alert>
        )}

        {tab === "submissions" ? (
          <Submissions subs={subs} features={data.features} onAccept={acceptSubmission} onDecline={async (s, reason) => {
            try {
              await decline(s.number, reason);
              setSubs((l) => l.filter((x) => x.number !== s.number));
              setMsg({ kind: "ok", text: `${s.name} was declined and the suggestion is closed on GitHub.` });
            } catch {
              setMsg({ kind: "err", text: `Couldn't decline ${s.name}. Your reason is still here; try again in a moment.` });
            }
          }} />
        ) : (
          <div className="grid items-start gap-8 md:grid-cols-[260px_1fr]">
            <aside className="md:sticky md:top-32">
              <nav className="grid max-h-[60svh] gap-0.5 overflow-y-auto rounded-xl p-1 ring-1 ring-foreground/10 md:max-h-[calc(100svh-12rem)]">
                {items.map((it, i) => (
                  <button
                    key={it.key + i}
                    type="button"
                    onClick={() => { setSel(i); setOpenEntry(null); }}
                    aria-current={i === safeSel ? "true" : undefined}
                    className={cn("grid rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted", i === safeSel && "bg-muted")}
                  >
                    <span className="truncate text-sm font-medium">{it.label}</span>
                    <span className="truncate text-xs text-muted-foreground">{it.sub}</span>
                  </button>
                ))}
              </nav>
              <Button variant="outline" className="mt-3 w-full" onClick={addItem}>
                <PlusIcon data-icon="inline-start" /> {tab === "features" ? "Add feature" : "Add all-in-one bot"}
              </Button>
            </aside>
            <section className="min-w-0">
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
              {items.length === 0 && <p className="text-muted-foreground">Nothing here yet.</p>}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Pieces ---------- */

// A wrapping <label> so clicking the text focuses the control inside. Checkboxes bring their own label, so they get a div.
function Field({ label, hint, children, wide, div }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean; div?: boolean }) {
  const Tag = div ? "div" : "label";
  return (
    <Tag className={cn("grid content-start gap-1.5", wide && "sm:col-span-2")}>
      <FieldTitle>{label}</FieldTitle>
      {children}
      {hint && <FieldDescription>{hint}</FieldDescription>}
    </Tag>
  );
}

const Text = ({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) => (
  <Input className="h-9" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
);
const Area = ({ value, onChange, rows = 6 }: { value: string; onChange: (v: string) => void; rows?: number }) => (
  <Textarea rows={rows} className="field-sizing-fixed" value={value} onChange={(e) => onChange(e.target.value)} />
);
const MD_HINT = "Blank line starts a new paragraph. **bold**, *italic* and [link text](https://…) work.";
const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-5 sm:grid-cols-2">{children}</div>;

function Toolbar({ onMove, onDelete, view, deleteLabel }: { onMove: (d: number) => void; onDelete: () => void; view?: string; deleteLabel: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="icon" onClick={() => onMove(-1)} aria-label="Move up"><ArrowUpIcon /></Button>
      <Button variant="outline" size="icon" onClick={() => onMove(1)} aria-label="Move down"><ArrowDownIcon /></Button>
      {view && (
        <Button variant="outline" nativeButton={false} render={<a href={view} target="_blank" rel="noopener" />}>
          View live <ExternalLinkIcon data-icon="inline-end" />
        </Button>
      )}
      <Button variant="destructive" onClick={onDelete}>{deleteLabel}</Button>
    </div>
  );
}

const Head = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
    {children}
  </div>
);

function Images({ images, onChange, previews, onUpload, name }: { images: Shot[]; onChange: (v: Shot[]) => void; previews: Record<string, string>; onUpload: Upload; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const set = (fn: (l: Shot[]) => void) => { const l = structuredClone(images); fn(l); onChange(l); };
  return (
    <UiField className="gap-2 sm:col-span-2">
      <FieldTitle>Showcase images <span className="font-normal text-muted-foreground">(shown as a carousel)</span></FieldTitle>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, i) => (
          <div className="grid gap-2 rounded-lg p-2 ring-1 ring-foreground/10" key={img.src + i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previews[img.src] ?? img.src} alt="" className="aspect-video w-full rounded-md bg-muted object-contain" />
            <Input className="h-8" placeholder="Describe the image (required)" value={img.alt} onChange={(e) => set((l) => void (l[i].alt = e.target.value))} />
            <div className="flex gap-1">
              <Button variant="ghost" size="icon-sm" onClick={() => set((l) => move(l, i, -1))} aria-label="Move image left"><ArrowLeftIcon /></Button>
              <Button variant="ghost" size="icon-sm" onClick={() => set((l) => move(l, i, 1))} aria-label="Move image right"><ArrowRightIcon /></Button>
              <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={() => set((l) => void l.splice(i, 1))}>Remove</Button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="grid min-h-32 place-items-center content-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
          onClick={() => input.current?.click()}
          disabled={busy}
        >
          <ImagePlusIcon className="size-5" aria-hidden="true" />
          {busy ? "Uploading…" : "Add image"}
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
    </UiField>
  );
}

type Upload = (f: File, name: string, max?: number) => Promise<Shot | null>;
type EditorProps = { previews: Record<string, string>; onUpload: Upload; onMove: (d: number) => void; onDelete: () => void };

function LogoField({ src, name, previews, onUpload, onChange }: { src?: string; name: string; previews: Record<string, string>; onUpload: Upload; onChange: (v?: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <UiField className="gap-1.5">
      <FieldTitle>Logo <span className="font-normal text-muted-foreground">(square, shown next to the name)</span></FieldTitle>
      <div className="flex items-center gap-2">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="size-9 rounded-[22%] object-cover ring-1 ring-foreground/10" src={previews[src] ?? src} alt="" width={36} height={36} />
        ) : (
          <span className="grid size-9 place-items-center rounded-[22%] bg-muted text-sm font-semibold text-muted-foreground ring-1 ring-foreground/10">{name.trim()[0]?.toUpperCase()}</span>
        )}
        <Button variant="outline" onClick={() => input.current?.click()} disabled={busy}>{busy ? "Uploading…" : src ? "Replace" : "Upload"}</Button>
        {src && <Button variant="ghost" className="text-destructive" onClick={() => onChange(undefined)}>Remove</Button>}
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
    </UiField>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex h-9 items-center gap-2 text-sm">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(!!v)} />
      {children}
    </label>
  );
}

function FeatureEditor({ f, change, openEntry, setOpenEntry, previews, onUpload, onMove, onDelete }: EditorProps & { f: Feature; change: (fn: (f: Feature) => void) => void; openEntry: string | null; setOpenEntry: (id: string | null) => void }) {
  const setEntry = (i: number, fn: (e: Entry) => void) => change((x) => fn(x.entries[i]));
  return (
    <>
      <Head title={f.title || "Untitled"}>
        <Toolbar onMove={onMove} onDelete={onDelete} view={featurePath(f)} deleteLabel="Delete feature" />
      </Head>
      <Grid>
        <Field label="Title"><Text value={f.title} onChange={(v) => change((x) => void (x.title = v))} /></Field>
        <Field label="URL slug" hint={`Page: ${featurePath(f)}. Changing it breaks existing links.`}>
          <Text value={f.slug} onChange={(v) => change((x) => void (x.slug = slugify(v)))} />
        </Field>
        <Field label="Section">
          <NativeSelect className="w-full [&>select]:h-9" value={f.section ?? ""} onChange={(e) => change((x) => void (x.section = (e.target.value || null) as Feature["section"]))}>
            {SECTIONS.map((s) => <NativeSelectOption key={s.slug} value={s.slug}>{s.title}</NativeSelectOption>)}
            <NativeSelectOption value="">{MORE.title}</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field label="On MEE6" div>
          <Check checked={f.mee6.premium} onChange={(v) => change((x) => void (x.mee6.premium = v))}>Premium only</Check>
        </Field>
        <Field label="MEE6's own description (quote)" wide>
          <Text value={f.mee6.quote ?? ""} onChange={(v) => change((x) => void (x.mee6.quote = v || undefined))} />
        </Field>
        <Field label="Note about MEE6" wide>
          <Area rows={2} value={f.mee6.note ?? ""} onChange={(v) => change((x) => void (x.mee6.note = v || undefined))} />
        </Field>
      </Grid>

      <div className="mt-12 mb-4 flex items-center justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-tight">Alternatives</h3>
        <Button
          onClick={() => {
            const id = unique("new-bot", f.entries.map((e) => e.id));
            change((x) => void x.entries.push({ id, name: "", url: "", price: "Free", body: "", images: [] }));
            setOpenEntry(id);
          }}
        >
          <PlusIcon data-icon="inline-start" /> Add alternative
        </Button>
      </div>
      {f.entries.length === 0 && <p className="text-muted-foreground">No alternatives yet.</p>}
      <div className="grid gap-3">
        {f.entries.map((e, i) => (
          <Collapsible
            key={i}
            open={openEntry === e.id}
            onOpenChange={(o) => (o ? setOpenEntry(e.id) : openEntry === e.id && setOpenEntry(null))}
            className="rounded-xl ring-1 ring-foreground/10"
          >
            <CollapsibleTrigger className="group/t flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left hover:bg-muted/50">
              <span className="flex-1 font-medium">
                {i + 1}. {e.name || "Unnamed"}
                {e.verdict === "avoid" && <Badge variant="destructive" className="ml-2">Avoid</Badge>}
              </span>
              <span className="truncate text-sm text-muted-foreground">{e.price}</span>
              <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[panel-open]/t:rotate-180" aria-hidden="true" />
            </CollapsibleTrigger>
            <CollapsibleContent className="border-t px-4 pt-4 pb-4">
              <Grid>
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
                <Field label="Verdict" div>
                  <Check checked={e.verdict === "avoid"} onChange={(v) => setEntry(i, (x) => { if (v) x.verdict = "avoid"; else delete x.verdict; })}>
                    Warn people away from this bot
                  </Check>
                </Field>
                <Field label="Review" hint={MD_HINT} wide>
                  <Area rows={9} value={e.body} onChange={(v) => setEntry(i, (x) => void (x.body = v))} />
                </Field>
                <Images images={e.images} name={e.name} previews={previews} onUpload={onUpload} onChange={(v) => setEntry(i, (x) => void (x.images = v))} />
              </Grid>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => change((x) => move(x.entries, i, -1))}><ArrowUpIcon data-icon="inline-start" /> Move up</Button>
                <Button variant="outline" onClick={() => change((x) => move(x.entries, i, 1))}><ArrowDownIcon data-icon="inline-start" /> Move down</Button>
                <Button variant="destructive" onClick={() => confirm(`Remove ${e.name || "this alternative"}?`) && change((x) => void x.entries.splice(i, 1))}>Remove</Button>
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </>
  );
}

function BotEditor({ b, change, previews, onUpload, onMove, onDelete }: EditorProps & { b: Bot; change: (fn: (b: Bot) => void) => void }) {
  const set = (k: keyof Omit<Bot, "images" | "logo">) => (v: string) => change((x) => void (x[k] = k === "slug" ? slugify(v) : v));
  return (
    <>
      <Head title={b.name || "Untitled"}>
        <Toolbar onMove={onMove} onDelete={onDelete} view={`/all-in-one-replacements/${b.slug}`} deleteLabel="Remove bot" />
      </Head>
      <Grid>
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
      </Grid>
    </>
  );
}

function Submissions({ subs, features, onAccept, onDecline }: { subs: OpenSubmission[]; features: Feature[]; onAccept: (s: OpenSubmission, target: string) => void; onDecline: (s: OpenSubmission, reason: string) => Promise<void> }) {
  if (!subs.length) return <p className="py-12 text-muted-foreground">No open suggestions. New ones from the public form show up here.</p>;
  return (
    <div className="grid max-w-3xl gap-4">
      {subs.map((s) => (
        <SubmissionCard key={s.number} s={s} features={features} onAccept={onAccept} onDecline={onDecline} />
      ))}
    </div>
  );
}

function SubmissionCard({ s, features, onAccept, onDecline }: { s: OpenSubmission; features: Feature[]; onAccept: (s: OpenSubmission, target: string) => void; onDecline: (s: OpenSubmission, reason: string) => Promise<void> }) {
  const [target, setTarget] = useState(features.some((f) => f.slug === s.feature) || s.feature === "all-in-one" ? s.feature : features[0]?.slug);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{s.name}</CardTitle>
        <CardDescription><time dateTime={s.createdAt}>{new Date(s.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time> · {s.github ? `@${s.github}` : s.submitter || "anonymous"}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p className="text-muted-foreground">
          <a className="text-foreground underline underline-offset-4" href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a> · {s.price || "No price given"} · suggested for{" "}
          <b className="text-foreground">{features.find((f) => f.slug === s.feature)?.title ?? s.feature}</b>
        </p>
        <div className="flex flex-wrap gap-2">
          {s.affiliated !== undefined &&
            (s.affiliated ? <Badge variant="destructive">Connected to the bot{s.affiliation ? `: ${s.affiliation}` : ""}</Badge> : <Badge variant="secondary">Not connected to the bot</Badge>)}
          {s.openSource !== undefined &&
            (s.openSource && s.repo ? (
              <Badge variant="outline" render={<a href={s.repo} target="_blank" rel="noopener noreferrer" />}>Open source <ExternalLinkIcon /></Badge>
            ) : (
              <Badge variant="secondary">Not open source</Badge>
            ))}
        </div>
        <p className="text-[0.9375rem] whitespace-pre-wrap">{s.why}</p>
      </CardContent>
      {declining ? (
        <CardFooter>
          <form
            className="grid w-full gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              await onDecline(s, reason);
              setBusy(false);
            }}
          >
            <label htmlFor={`reason-${s.number}`} className="font-medium">
              Reason <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id={`reason-${s.number}`}
              aria-describedby={`reason-hint-${s.number}`}
              className="bg-background"
              rows={3}
              maxLength={1000}
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <p id={`reason-hint-${s.number}`} className="text-muted-foreground">
              Declining closes the suggestion on GitHub. The reason is posted there publicly.
            </p>
            <div className="mt-1 flex gap-2">
              <Button type="submit" variant="destructive" disabled={busy}>{busy ? "Declining…" : "Decline suggestion"}</Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => setDeclining(false)}>Cancel</Button>
            </div>
          </form>
        </CardFooter>
      ) : (
        <CardFooter className="flex-wrap gap-2">
          <NativeSelect value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Add to">
            <NativeSelectOption value="all-in-one">All-in-one list</NativeSelectOption>
            {features.map((f) => <NativeSelectOption key={f.slug} value={f.slug}>{f.title}</NativeSelectOption>)}
          </NativeSelect>
          <Button onClick={() => onAccept(s, target)}>Add as draft</Button>
          <Button variant="destructive" onClick={() => setDeclining(true)}>Decline</Button>
          {s.link !== "#" && (
            <Button variant="link" nativeButton={false} render={<a href={s.link} target="_blank" rel="noopener" />}>
              Open on GitHub
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
