"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { XIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Shot } from "@/lib/data";
import { cn } from "@/lib/utils";
import { FIT, MAX, fitScale, place, zoomAt, type View } from "@/lib/zoom";

const PAN = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>;

// Full-screen viewer: click, scroll or pinch to zoom, drag to look around, swipe or use the arrows to change image.
export default function ImageViewer({ images, label, index, onIndex, onClose, finalFocus }: {
  images: Shot[];
  label: string;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [start] = useState(index);
  const [view, setView] = useState<View>(FIT);
  const [gliding, setGliding] = useState(true); // animate button zooms, but follow fingers and the wheel directly
  const stage = useRef<HTMLDivElement | null>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const current = useRef(index);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);
  const zoomed = useRef(false);
  const multi = images.length > 1;

  useEffect(() => {
    zoomed.current = view.s > 1;
  }, [view]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => {
      current.current = api.selectedScrollSnap();
      setView(FIT);
      onIndex(current.current);
    };
    api.on("select", onSelect);
    return () => void api.off("select", onSelect);
  }, [api, onIndex]);

  const sizes = () => {
    const box = stage.current!.getBoundingClientRect();
    const img = imgs.current[current.current];
    const st = { w: box.width, h: box.height };
    return { box, st, im: img?.naturalWidth ? { w: img.naturalWidth, h: img.naturalHeight } : st };
  };
  const fromCenter = (x: number, y: number) => {
    const { box } = sizes();
    return { x: x - box.left - box.width / 2, y: y - box.top - box.height / 2 };
  };
  const zoomBy = (k: number, p = { x: 0, y: 0 }) => {
    const { st, im } = sizes();
    setView((v) => zoomAt(v, v.s * k, p, st, im));
  };
  const step = (k: number) => {
    setGliding(true);
    zoomBy(k);
  };
  const reset = () => {
    setGliding(true);
    setView(FIT);
  };

  // React's own wheel listener is passive, so it can't stop the browser from zooming the whole page.
  const attachStage = useCallback((el: HTMLDivElement) => {
    stage.current = el;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setGliding(false);
      zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), fromCenter(e.clientX, e.clientY));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    if (!pointers.current.size) moved.current = 0;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zoomed.current || pointers.current.size > 1) stage.current!.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const before = pointers.current.get(e.pointerId);
    if (!before) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, now);
    const d = { x: now.x - before.x, y: now.y - before.y };
    moved.current += Math.hypot(d.x, d.y);
    const { st, im } = sizes();
    if (other) {
      const k = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(before.x - other.x, before.y - other.y));
      const mid = fromCenter((now.x + other.x) / 2, (now.y + other.y) / 2);
      setGliding(false);
      setView((v) => {
        const z = zoomAt(v, v.s * k, mid, st, im);
        return place({ s: z.s, x: z.x + d.x / 2, y: z.y + d.y / 2 }, st, im);
      });
    } else if (zoomed.current) {
      setGliding(false);
      setView((v) => place({ s: v.s, x: v.x + d.x, y: v.y + d.y }, st, im));
    }
  }

  const onPointerEnd = (e: React.PointerEvent) => void pointers.current.delete(e.pointerId);

  function onClick(e: React.MouseEvent) {
    if (moved.current > 6) return; // the end of a drag, not a click
    if (view.s > 1) return reset();
    const p = fromCenter(e.clientX, e.clientY);
    const { st, im } = sizes();
    const k = fitScale(st, im);
    if (Math.abs(p.x) > (im.w * k) / 2 || Math.abs(p.y) > (im.h * k) / 2) return onClose();
    setGliding(true);
    // Go to the image's real size, but always zoom in enough to notice.
    setView(zoomAt(FIT, Math.min(4, Math.max(2, 1 / k)), p, st, im));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const pan = PAN[e.key];
    if (pan && view.s > 1) {
      const { st, im } = sizes();
      setGliding(true);
      setView((v) => place({ s: v.s, x: v.x + pan[0] * 120, y: v.y + pan[1] * 120 }, st, im));
    } else if (e.key === "ArrowLeft") api?.scrollPrev();
    else if (e.key === "ArrowRight") api?.scrollNext();
    else if (e.key === "+" || e.key === "=") step(1.5);
    else if (e.key === "-") step(1 / 1.5);
    else if (e.key === "0") reset();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  return (
    <DialogContent
      showCloseButton={false}
      finalFocus={finalFocus}
      onKeyDownCapture={onKeyDown}
      className="inset-0 h-dvh max-w-none translate-x-0 translate-y-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 rounded-none bg-background p-0 ring-0 sm:max-w-none"
    >
      <div className="flex items-center gap-1 px-3 py-2">
        <DialogTitle className="min-w-0 flex-1 truncate px-1 font-semibold">{label}</DialogTitle>
        <Button variant="ghost" size="icon-lg" onClick={() => step(1 / 1.5)} disabled={view.s <= 1} aria-label="Zoom out"><ZoomOutIcon /></Button>
        <Button variant="ghost" size="lg" onClick={reset} disabled={view.s <= 1} aria-label={`Zoom ${Math.round(view.s * 100)}%, reset`} className="w-14 px-0 tabular-nums">
          {Math.round(view.s * 100)}%
        </Button>
        <Button variant="ghost" size="icon-lg" onClick={() => step(1.5)} disabled={view.s >= MAX} aria-label="Zoom in"><ZoomInIcon /></Button>
        <DialogClose render={<Button variant="ghost" size="icon-lg" className="ml-2" />} aria-label="Close"><XIcon /></DialogClose>
      </div>
      <Carousel setApi={setApi} opts={{ loop: true, startIndex: start, watchDrag: () => !zoomed.current }} aria-label={label} className="min-h-0 bg-muted">
        <div
          ref={attachStage}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClick={onClick}
          className={cn("h-full touch-none select-none *:h-full", view.s > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        >
          <CarouselContent className="ml-0 h-full">
            {images.map((img, i) => (
              <CarouselItem key={img.src + i} aria-hidden={i !== index} className="h-full overflow-hidden pl-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={(el) => void (imgs.current[i] = el)}
                  src={img.src}
                  alt={img.alt}
                  draggable={false}
                  className={cn("size-full object-contain", gliding && "transition-transform duration-200 ease-out")}
                  style={i === index ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` } : undefined}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </div>
        {multi && (
          <>
            <CarouselPrevious size="icon-lg" className="left-3 bg-background dark:bg-background" />
            <CarouselNext size="icon-lg" className="right-3 bg-background dark:bg-background" />
          </>
        )}
      </Carousel>
      <div className="flex items-baseline justify-between gap-4 px-4 py-3">
        <DialogDescription>{images[index]?.alt}</DialogDescription>
        {multi && <span className="shrink-0 text-muted-foreground tabular-nums" aria-live="polite">{index + 1} / {images.length}</span>}
      </div>
    </DialogContent>
  );
}
