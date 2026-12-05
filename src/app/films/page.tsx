import type { Metadata } from "next";
import { getCategories, getPublishedVideos, getSiteConfig } from "@/lib/queries";
import { PublicLayout } from "@/components/public/PublicLayout";
import { FilmsClient } from "@/components/public/FilmsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Films",
  description: "Cinematic wildlife and visual storytelling films.",
};

export default async function FilmsPage() {
  const [config, videos, categories] = await Promise.all([
    getSiteConfig(),
    getPublishedVideos(),
    getCategories(),
  ]);

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-10">
        <div className="mb-12 max-w-2xl space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
            Motion Studies
          </p>
          <h1 className="font-serif text-5xl font-light text-white sm:text-6xl">
            Films
          </h1>
          <p className="text-sm leading-relaxed text-[#A0A0A0]">
            Short atmospheric documentaries, field dispatches, and moving-image
            studies from the natural world.
          </p>
        </div>

        <FilmsClient videos={videos} categories={categories} />
      </div>
    </PublicLayout>
  );
}
