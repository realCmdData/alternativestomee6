"use client";
import Image from "next/image";
import { useState } from "react";
import { PlayIcon } from "lucide-react";

// Loads YouTube only after a click, so the page stays fast and nothing tracks visitors who don't watch.
export default function Video({ id, title, thumb }: { id: string; title: string; thumb: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
      {playing ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group/v absolute inset-0 grid place-items-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <Image src={thumb} alt="" fill sizes="(max-width: 860px) 92vw, 480px" className="object-cover" />
          <span className="relative grid size-16 place-items-center rounded-full bg-white text-neutral-900 shadow-lg transition-transform group-hover/v:scale-105 group-active/v:scale-95">
            <PlayIcon className="size-6 translate-x-0.5 fill-current" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}
