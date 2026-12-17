"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { matches } from "@/lib/search";

// Rows arrive rendered by the server, so the content file never ships to the browser.
export type Group = { title: string; blurb: React.ReactNode; items: { href: string; text: string; row: React.ReactNode }[] };

export default function Finder({ groups, placeholder }: { groups: Group[]; placeholder: string }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => matches(i.text, q)) }))
    .filter((g) => g.items.length > 0);
  const hits = shown.flatMap((g) => g.items);

  return (
    <>
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim() && hits[0]) router.push(hits[0].href);
        }}
      >
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          type="search"
          aria-label="Search plugins and bots"
          placeholder={placeholder}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoComplete="off"
          enterKeyHint="go"
          className="h-12 pr-4 pl-12 text-base md:text-base"
        />
      </form>
      <p className="sr-only" role="status">{q.trim() && `${hits.length} ${hits.length === 1 ? "result" : "results"}`}</p>
      <div className="mt-8 grid gap-10">
        {shown.map((g) => (
          <section key={g.title} className="grid gap-x-12 gap-y-3 md:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
            <div className="md:pt-3">
              <h2 className="font-semibold">{g.title}</h2>
              <div className="mt-1 text-sm text-muted-foreground">{g.blurb}</div>
            </div>
            <ul className="min-w-0 self-start divide-y border-y">
              {g.items.map((i) => <li key={i.href}>{i.row}</li>)}
            </ul>
          </section>
        ))}
        {hits.length === 0 && (
          <p className="text-muted-foreground">
            Nothing matches &ldquo;{q.trim()}&rdquo;. Try a MEE6 plugin name like Leveling, or{" "}
            <Link href="/suggest" className="text-primary underline underline-offset-4">suggest a bot</Link> we should add.
          </p>
        )}
      </div>
    </>
  );
}
