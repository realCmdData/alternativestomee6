"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ZoomInIcon } from "lucide-react";
import ImageViewer from "@/components/ImageViewer";
import {
  Carousel as Root,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Dialog } from "@/components/ui/dialog";
import type { Shot } from "@/lib/data";

export default function Carousel({ images, label }: { images: Shot[]; label: string }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0); // a new key per opening, so the viewer starts on the current image
  const slides = useRef<(HTMLButtonElement | null)[]>([]);
  const multi = images.length > 1;

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => void api.off("select", onSelect);
  }, [api]);

  // Closing the viewer leaves the page on the image you were looking at.
  const follow = useCallback((i: number) => {
    setIndex(i);
    api?.scrollTo(i, true);
  }, [api]);

  if (!images.length) return null;
  return (
    <figure className="mb-6" aria-label={label}>
      <Root setApi={setApi} opts={{ loop: true }} aria-label={label} className="overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
        <CarouselContent className="ml-0">
          {images.map((img, i) => (
            <CarouselItem key={img.src + i} className="pl-0">
              <button
                ref={(el) => void (slides.current[i] = el)}
                type="button"
                onClick={() => {
                  setOpened((n) => n + 1);
                  setOpen(true);
                }}
                tabIndex={i === index ? undefined : -1}
                aria-label={`Zoom in: ${img.alt}`}
                className="group relative block aspect-video w-full cursor-zoom-in outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <Image src={img.src} alt={img.alt} fill sizes="(max-width: 800px) 92vw, 720px" className="object-contain" />
                <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md bg-background px-2.5 py-1.5 text-sm font-medium ring-1 ring-foreground/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <ZoomInIcon className="size-4" /> <span className="max-sm:hidden">Zoom in</span>
                </span>
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        {multi && (
          <>
            <CarouselPrevious size="icon-lg" className="left-3 bg-background dark:bg-background" />
            <CarouselNext size="icon-lg" className="right-3 bg-background dark:bg-background" />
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
      {multi && (
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`Show image ${i + 1}: ${img.alt}`}
              aria-current={i === index ? "true" : undefined}
              className="relative aspect-video w-16 overflow-hidden sm:w-20 rounded-md bg-muted opacity-60 ring-1 ring-foreground/10 transition-opacity outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 aria-current:opacity-100 aria-current:ring-2 aria-current:ring-primary"
            >
              <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <ImageViewer key={opened} images={images} label={label} index={index} onIndex={follow} onClose={() => setOpen(false)} finalFocus={() => slides.current[index]} />
      </Dialog>
    </figure>
  );
}
