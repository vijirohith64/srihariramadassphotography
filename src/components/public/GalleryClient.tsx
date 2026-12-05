"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2, Search, Sparkles } from "lucide-react";
import type { Category, Photograph } from "@/types/database";
import { Lightbox } from "@/components/public/Lightbox";

export function GalleryClient({
  photographs,
  categories,
  total,
  page,
  limit,
  activeCategory,
  searchQuery,
  featuredOnly,
}: {
  photographs: Photograph[];
  categories: Category[];
  total: number;
  page: number;
  limit: number;
  activeCategory: string;
  searchQuery: string;
  featuredOnly: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  function updateFilters(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === "all") params.delete(k);
      else params.set(k, v);
    }
    if (!("page" in updates)) {
      params.delete("page");
    }
    const qs = params.toString();
    router.push(qs ? `/gallery?${qs}` : "/gallery");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateFilters({ q: searchInput.trim() || null });
  }

  return (
    <div className="space-y-10">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-6 border-y border-[#292929] py-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateFilters({ category: "all" })}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] transition-colors ${
              activeCategory === "all"
                ? "bg-white text-[#080808]"
                : "border border-[#292929] bg-[#121212] text-[#A0A0A0] hover:border-white hover:text-white"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilters({ category: cat.slug })}
              className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeCategory === cat.slug
                  ? "bg-white text-[#080808]"
                  : "border border-[#292929] bg-[#121212] text-[#A0A0A0] hover:border-white hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              updateFilters({ featured: featuredOnly ? null : "true" })
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] transition-colors ${
              featuredOnly
                ? "border border-white bg-[#181818] text-white"
                : "border border-[#292929] bg-[#121212] text-[#A0A0A0] hover:border-white hover:text-white"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>Featured</span>
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686868]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title, location, camera..."
            className="w-full border border-[#292929] bg-[#121212] py-2 pl-9 pr-4 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
          />
        </form>
      </div>

      {/* Masonry Grid */}
      {photographs.length === 0 ? (
        <div className="border border-[#292929] bg-[#121212] p-16 text-center">
          <p className="font-serif text-2xl text-white">No Photographs Found</p>
          <p className="mt-2 text-sm text-[#A0A0A0]">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="columns-1 gap-3 space-y-3 sm:columns-2 lg:columns-3">
          {photographs.map((photo, index) => (
            <div
              key={photo.id}
              className="group relative break-inside-avoid overflow-hidden bg-[#121212]"
            >
              <Link href={`/gallery/${photo.slug}`} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.thumbnail_url || photo.image_url}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="font-serif text-lg text-white">{photo.title}</p>
                  {photo.location && (
                    <p className="text-[11px] text-[#A0A0A0]">{photo.location}</p>
                  )}
                </div>
              </Link>

              {/* Overlay fullscreen trigger */}
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Open ${photo.title} fullscreen`}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-[#080808]/75 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white hover:text-[#080808]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#292929] pt-8">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => updateFilters({ page: String(page - 1) })}
            className="inline-flex items-center gap-2 border border-[#292929] bg-[#121212] px-4 py-2 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:border-white disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <span className="font-mono text-xs text-[#A0A0A0]">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => updateFilters({ page: String(page + 1) })}
            className="inline-flex items-center gap-2 border border-[#292929] bg-[#121212] px-4 py-2 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:border-white disabled:opacity-30"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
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
