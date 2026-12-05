"use client";

import { useState } from "react";
import { Play, X } from "lucide-react";
import type { Category, Video } from "@/types/database";
import { getVideoEmbedUrl } from "@/lib/utils";

export function FilmsClient({
  videos,
  categories,
}: {
  videos: Video[];
  categories: Category[];
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);

  const filtered =
    activeCategory === "all"
      ? videos
      : videos.filter((v) => v.category?.slug === activeCategory);

  return (
    <div className="space-y-10">
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-y border-[#292929] py-5">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] transition-colors ${
              activeCategory === "all"
                ? "bg-white text-[#080808]"
                : "border border-[#292929] bg-[#121212] text-[#A0A0A0] hover:border-white hover:text-white"
            }`}
          >
            All Films
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeCategory === cat.slug
                  ? "bg-white text-[#080808]"
                  : "border border-[#292929] bg-[#121212] text-[#A0A0A0] hover:border-white hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-[#292929] bg-[#121212] p-16 text-center">
          <p className="font-serif text-2xl text-white">No Films Available</p>
          <p className="mt-2 text-sm text-[#A0A0A0]">
            Published motion studies and short films will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((video) => (
            <div
              key={video.id}
              className="group border border-[#292929] bg-[#121212] transition-colors hover:border-[#686868]"
            >
              <button
                type="button"
                onClick={() => setActiveVideo(video)}
                className="relative block aspect-video w-full overflow-hidden bg-[#181818] text-left"
              >
                {video.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#181818] text-xs uppercase tracking-widest text-[#686868]">
                    Film Preview
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-[#080808]/25">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-[#080808]/75 text-white transition-transform group-hover:scale-110">
                    <Play className="h-5 w-5 fill-white" />
                  </div>
                </div>
              </button>

              <div className="p-6 space-y-2">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#686868]">
                  <span>{video.category?.name || "Film"}</span>
                  <span>{video.video_provider}</span>
                </div>
                <h3 className="font-serif text-2xl text-white">{video.title}</h3>
                {video.description && (
                  <p className="text-sm leading-relaxed text-[#A0A0A0]">
                    {video.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/95 p-4 backdrop-blur-lg">
          <div className="w-full max-w-5xl border border-[#292929] bg-[#121212]">
            <div className="flex items-center justify-between border-b border-[#292929] px-6 py-4">
              <h3 className="font-serif text-xl text-white">{activeVideo.title}</h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="p-1 text-[#A0A0A0] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {activeVideo.video_provider === "upload" ? (
                <video
                  src={activeVideo.video_url}
                  controls
                  autoPlay
                  preload="metadata"
                  className="h-full w-full"
                />
              ) : (
                <iframe
                  src={
                    getVideoEmbedUrl(
                      activeVideo.video_url,
                      activeVideo.video_provider
                    ) || activeVideo.video_url
                  }
                  title={activeVideo.title}
                  className="h-full w-full"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
