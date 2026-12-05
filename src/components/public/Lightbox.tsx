"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Photograph } from "@/types/database";

export function Lightbox({
  photographs,
  activeIndex,
  onClose,
  onNavigate,
}: {
  photographs: Photograph[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const touchStartX = useRef<number | null>(null);
  const current = activeIndex !== null ? photographs[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && activeIndex !== null) {
        onNavigate((activeIndex + 1) % photographs.length);
      }
      if (e.key === "ArrowLeft" && activeIndex !== null) {
        onNavigate((activeIndex - 1 + photographs.length) % photographs.length);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, photographs.length, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {current && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#080808]/96 backdrop-blur-xl"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(delta) > 50) {
              if (delta < 0) onNavigate((activeIndex + 1) % photographs.length);
              else onNavigate((activeIndex - 1 + photographs.length) % photographs.length);
            }
            touchStartX.current = null;
          }}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#292929]/70">
            <div className="flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-[#A0A0A0]">
              <span>
                {activeIndex + 1} / {photographs.length}
              </span>
              {current.category?.name && (
                <>
                  <span className="text-[#292929]">•</span>
                  <span>{current.category.name}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-4">
              <Link
                href={`/gallery/${current.slug}`}
                onClick={onClose}
                className="flex items-center gap-1.5 border border-[#292929] px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-white transition-colors hover:border-white"
              >
                <span>View Story & EXIF</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close fullscreen viewer"
                className="p-2 text-[#A0A0A0] transition-colors hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Image Stage */}
          <div className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-16">
            {photographs.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onNavigate((activeIndex - 1 + photographs.length) % photographs.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 z-10 hidden h-11 w-11 items-center justify-center border border-[#292929] bg-[#121212]/80 text-white transition-colors hover:border-white sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="relative max-h-[75vh] max-w-6xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.image_url}
                alt={current.title}
                className="max-h-[75vh] w-auto max-w-full object-contain shadow-2xl"
              />
            </motion.div>

            {photographs.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % photographs.length)}
                aria-label="Next photograph"
                className="absolute right-3 z-10 hidden h-11 w-11 items-center justify-center border border-[#292929] bg-[#121212]/80 text-white transition-colors hover:border-white sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Caption & EXIF footer */}
          <div className="border-t border-[#292929]/70 px-6 py-4">
            <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-serif text-xl text-white">{current.title}</h3>
                {(current.location || current.caption) && (
                  <p className="text-xs text-[#A0A0A0]">
                    {[current.location, current.caption].filter(Boolean).join(" — ")}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#686868]">
                {current.camera && <span>{current.camera}</span>}
                {current.lens && <span>{current.lens}</span>}
                {current.aperture && <span>{current.aperture}</span>}
                {current.shutter_speed && <span>{current.shutter_speed}</span>}
                {current.iso && <span>ISO {current.iso}</span>}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
