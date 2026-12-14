"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/data";

const Arrow = ({ dir }: { dir: "l" | "r" }) => (
  <svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true">
    <path d={dir === "l" ? "M7 1 1 7l6 6" : "m1 1 6 6-6 6"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Native scroll-snap does the physics (momentum, rubber-banding, interruption); we only add controls.
export default function Carousel({ images, label }: { images: Shot[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<Shot | null>(null);
  const multi = images.length > 1;

  useEffect(() => {
    const el = track.current;
    if (!el || !multi) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const slides = [...el.children] as HTMLElement[];
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        slides.forEach((s, i) => {
          if (Math.abs(s.offsetLeft + s.clientWidth / 2 - mid) < Math.abs(slides[best].offsetLeft + slides[best].clientWidth / 2 - mid)) best = i;
        });
        setIndex(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [multi]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  const go = (i: number) => {
    const el = track.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    if (!el || !slide) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: slide.offsetLeft - (el.clientWidth - slide.clientWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };

  if (!images.length) return null;
  return (
    <figure className={`carousel${multi ? " multi" : ""}`} aria-roledescription="carousel" aria-label={label}>
      <div className="track" ref={track} tabIndex={multi ? 0 : -1} aria-label={multi ? `${label}, scroll for more` : undefined}>
        {images.map((img, i) => (
          <button
            key={img.src + i}
            className="slide"
            onClick={() => setOpen(img)}
            aria-label={`Enlarge: ${img.alt}`}
            aria-roledescription="slide"
          >
            <Image src={img.src} alt={img.alt} fill sizes="(max-width: 800px) 92vw, 720px" />
          </button>
        ))}
      </div>
      <div className="carousel-bar">
        <figcaption className="cap">{images[index]?.alt}</figcaption>
        {multi && (
          <div className="carousel-ctrls">
            <span className="count" aria-live="polite">{index + 1} / {images.length}</span>
            <button className="icon-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous image"><Arrow dir="l" /></button>
            <button className="icon-btn" onClick={() => go(index + 1)} disabled={index === images.length - 1} aria-label="Next image"><Arrow dir="r" /></button>
          </div>
        )}
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        {open && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.src} alt={open.alt} />
            <p>{open.alt}</p>
            <button className="icon-btn" onClick={() => dialog.current?.close()} aria-label="Close" autoFocus>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </>
        )}
      </dialog>
    </figure>
  );
}
