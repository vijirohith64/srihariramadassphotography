"use client";

import { useState } from "react";
import Link from "next/link";
import { Maximize2 } from "lucide-react";
import type { Photograph } from "@/types/database";
import { Lightbox } from "@/components/public/Lightbox";

export function HomeExhibitionGrid({
  heroImageUrl,
  heroTitle,
  photographs,
  isShowcaseFallback,
}: {
  heroImageUrl: string;
  heroTitle: string;
  photographs: Photograph[];
  isShowcaseFallback: boolean;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      {/* Panoramic Lead Photograph — pure, uninterrupted frame */}
      {heroImageUrl ? (
        <div className="group relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-[#181818]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImageUrl}
            alt={heroTitle}
            className="h-full w-full object-cover object-center transition-transform duration-1000 group-hover:scale-[1.015]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <Link
            href="/gallery"
            className="absolute bottom-5 right-5 border border-white/40 bg-[#080808]/75 px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 hover:border-white hover:bg-white hover:text-[#080808]"
          >
            Explore Gallery →
          </Link>
        </div>
      ) : (
        <div className="flex aspect-[21/9] w-full flex-col items-center justify-center border border-[#222222] bg-[#121212] p-8 text-center">
          <p className="font-serif text-2xl font-light text-white">
            No Hero Photograph Set
          </p>
          <p className="mt-2 text-xs text-[#686868]">
            Upload your homepage hero photograph in Admin → Website Settings.
          </p>
        </div>
      )}

      {/* 3-Column Edge-to-Edge Exhibition Grid */}
      {photographs.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {photographs.map((photo, index) => (
          <div
            key={photo.id}
            className="group relative aspect-[4/3] overflow-hidden bg-[#181818]"
          >
            {isShowcaseFallback ? (
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="block h-full w-full text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.thumbnail_url || photo.image_url}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="font-serif text-lg text-white">{photo.title}</p>
                  {photo.location && (
                    <p className="text-[11px] text-[#A0A0A0]">{photo.location}</p>
                  )}
                </div>
              </button>
            ) : (
              <>
                <Link href={`/gallery/${photo.slug}`} className="block h-full w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumbnail_url || photo.image_url}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <p className="font-serif text-lg text-white">{photo.title}</p>
                    {photo.location && (
                      <p className="text-[11px] text-[#A0A0A0]">{photo.location}</p>
                    )}
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open ${photo.title} fullscreen`}
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-[#080808]/75 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white hover:text-[#080808]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        ))}
        </div>
      ) : (
        <div className="border border-[#222222] bg-[#121212] p-10 text-center text-xs text-[#686868]">
          No photographs published yet. Upload and publish from Admin → Photographs.
        </div>
      )}

      <Lightbox
        photographs={photographs}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
