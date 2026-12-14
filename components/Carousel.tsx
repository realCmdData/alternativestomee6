"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Carousel as Root,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Shot } from "@/lib/data";

export default function Carousel({ images, label }: { images: Shot[]; label: string }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<Shot | null>(null);
  const multi = images.length > 1;

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => void api.off("select", onSelect);
  }, [api]);

  if (!images.length) return null;
  return (
    <figure className="mb-6" aria-label={label}>
      <Root setApi={setApi} opts={{ align: "center" }} className="overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
        <CarouselContent className="ml-0">
          {images.map((img, i) => (
            <CarouselItem key={img.src + i} className="pl-0">
              <button
                type="button"
                onClick={() => setOpen(img)}
                aria-label={`Enlarge: ${img.alt}`}
                className="relative block aspect-video w-full cursor-zoom-in outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <Image src={img.src} alt={img.alt} fill sizes="(max-width: 800px) 92vw, 720px" className="object-contain" />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        {multi && (
          <>
            <CarouselPrevious className="left-3 bg-background/90 disabled:opacity-0" />
            <CarouselNext className="right-3 bg-background/90 disabled:opacity-0" />
          </>
        )}
      </Root>
      <div className="mt-2 flex items-baseline justify-between gap-4 text-sm text-muted-foreground">
        <figcaption>{images[index]?.alt}</figcaption>
        {multi && (
          <span className="shrink-0 tabular-nums" aria-live="polite">
            {index + 1} / {images.length}
          </span>
        )}
      </div>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] gap-3 p-3 sm:max-w-5xl">
          <DialogTitle className="sr-only">{label}</DialogTitle>
          {open && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={open.src} alt={open.alt} className="max-h-[80svh] w-full rounded-lg object-contain" />
              <DialogDescription className="px-1 pb-1">{open.alt}</DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </figure>
  );
}
