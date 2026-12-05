import { Suspense } from "react";
import type { Metadata } from "next";
import {
  getCategories,
  getPublishedPhotographs,
  getSiteConfig,
} from "@/lib/queries";
import { SHOWCASE_PHOTOGRAPHS } from "@/lib/defaults";
import { PublicLayout } from "@/components/public/PublicLayout";
import { GalleryClient } from "@/components/public/GalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse the curated fine-art photography archive.",
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    featured?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category || "all";
  const searchQuery = params.q || "";
  const featuredOnly = params.featured === "true";
  const page = Math.max(1, Number(params.page || 1));
  const limit = 18;

  const [config, categories, photosResult] = await Promise.all([
    getSiteConfig(),
    getCategories(),
    getPublishedPhotographs({
      categorySlug: activeCategory,
      search: searchQuery,
      featuredOnly,
      page,
      limit,
    }),
  ]);

  const hasDbPhotos = photosResult.total > 0 || activeCategory !== "all" || Boolean(searchQuery) || featuredOnly;
  const displayPhotos = hasDbPhotos ? photosResult.items : SHOWCASE_PHOTOGRAPHS;
  const displayTotal = hasDbPhotos ? photosResult.total : SHOWCASE_PHOTOGRAPHS.length;

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="mb-10 text-center space-y-2">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#686868]">
            Visual Archive
          </p>
          <h1 className="font-sans text-lg font-medium tracking-[0.28em] text-white uppercase sm:text-xl">
            Gallery
          </h1>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] animate-pulse bg-[#121212]"
                />
              ))}
            </div>
          }
        >
          <GalleryClient
            photographs={displayPhotos}
            categories={categories}
            total={displayTotal}
            page={page}
            limit={limit}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            featuredOnly={featuredOnly}
          />
        </Suspense>
      </div>
    </PublicLayout>
  );
}
