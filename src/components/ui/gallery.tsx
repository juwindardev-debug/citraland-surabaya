"use client";

import { useCallback, useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GalleryImage {
  id: string;
  url: string;
  alt: string | null;
}

/**
 * Accessible image gallery: a large image + thumbnail rail, opening a fullscreen
 * lightbox on click. Lightbox supports keyboard (ArrowLeft/Right, Escape), a visible
 * focus ring, click-outside-to-close, and locks body scroll while open. All images are
 * demo/illustrative.
 */
export function Gallery({ images, className }: { images: GalleryImage[]; className?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [active, setActive] = useState(0);

  const count = images.length;
  const open = openIndex !== null;

  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(() => setOpenIndex((i) => (i === null ? i : (i + 1) % count)), [count]);
  const prev = useCallback(() => setOpenIndex((i) => (i === null ? i : (i - 1 + count) % count)), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, next, prev]);

  if (count === 0) return null;
  const heroImg = images[active] ?? images[0];

  return (
    <div className={className}>
      {/* Main image */}
      <button
        type="button"
        onClick={() => setOpenIndex(active)}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2"
        aria-label="Perbesar foto"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroImg.url} alt={heroImg.alt ?? ""} className="h-full w-full object-cover" />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
          <Expand className="h-3.5 w-3.5" aria-hidden /> Perbesar
        </span>
      </button>

      {/* Thumbnails */}
      {count > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {images.slice(0, 8).map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Foto ${i + 1}`}
              aria-pressed={active === i}
              className={cn(
                "overflow-hidden rounded-[var(--radius-sm)] border bg-surface-2 transition",
                active === i ? "border-accent ring-1 ring-accent/40" : "border-border hover:border-accent/50",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt ?? ""} loading="lazy" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      {/* Lightbox */}
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Galeri foto"
          className="fixed inset-0 z-[60] flex flex-col bg-black/90 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <div className="flex items-center justify-between text-white/80">
            <span className="text-sm tabular-nums">{(openIndex ?? 0) + 1} / {count}</span>
            <button
              type="button"
              onClick={close}
              aria-label="Tutup galeri"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {count > 1 ? (
              <button
                type="button"
                onClick={prev}
                aria-label="Sebelumnya"
                className="absolute left-0 grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={(images[openIndex ?? 0] ?? heroImg).url}
              alt={(images[openIndex ?? 0] ?? heroImg).alt ?? ""}
              className="max-h-[80vh] max-w-full rounded-[var(--radius-md)] object-contain"
            />
            {count > 1 ? (
              <button
                type="button"
                onClick={next}
                aria-label="Berikutnya"
                className="absolute right-0 grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronRight className="h-6 w-6" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
