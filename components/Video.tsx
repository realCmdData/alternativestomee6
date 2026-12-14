"use client";
import Image from "next/image";
import { useState } from "react";

// Loads YouTube only after a click, so the page stays fast and nothing tracks visitors who don't watch.
export default function Video({ id, title, thumb }: { id: string; title: string; thumb: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="video">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`}>
          <Image src={thumb} alt="" fill sizes="(max-width: 860px) 92vw, 540px" />
          <span className="play">
            <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M21 12 1 23V1z" fill="#1d1d1f" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
