import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedCollectionBySlug, getSiteConfig } from "@/lib/queries";
import { PublicLayout } from "@/components/public/PublicLayout";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getPublishedCollectionBySlug(slug);
  if (!collection) return { title: "Collection Not Found" };

  return {
    title: collection.title,
    description: collection.description || collection.title,
    openGraph: {
      title: collection.title,
      description: collection.description || collection.title,
      images: collection.cover_image ? [{ url: collection.cover_image }] : undefined,
    },
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, collection] = await Promise.all([
    getSiteConfig(),
    getPublishedCollectionBySlug(slug),
  ]);

  if (!collection) notFound();

  const photos = collection.photographs ?? [];
  const leadPhoto = photos[0] ?? null;
  const gridPhotos = photos.slice(1);

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        {/* Centered Collection Header */}
        <header className="mb-10 text-center space-y-3">
          <h1 className="font-serif text-3xl font-light tracking-[0.22em] text-white uppercase sm:text-4xl">
            {collection.title}
          </h1>
          {collection.description && (
            <p className="mx-auto max-w-2xl text-xs leading-relaxed text-[#A0A0A0] sm:text-sm">
              {collection.description}
            </p>
          )}
        </header>

        {photos.length === 0 ? (
          <div className="bg-[#121212] p-14 text-center text-sm text-[#A0A0A0]">
            No published photographs in this collection yet.
          </div>
        ) : (
          <div className="space-y-3">
            {/* Lead Panoramic Plate */}
            {leadPhoto && (
              <Link
                href={`/gallery/${leadPhoto.slug}`}
                className="group relative block aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-[#121212]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={leadPhoto.image_url}
                  alt={leadPhoto.title}
                  className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute bottom-0 left-0 right-0 p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="font-serif text-2xl text-white">{leadPhoto.title}</p>
                  {leadPhoto.location && (
                    <p className="text-xs text-[#A0A0A0]">{leadPhoto.location}</p>
                  )}
                </div>
              </Link>
            )}

            {/* 3-Column Bento Grid */}
            {gridPhotos.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {gridPhotos.map((photo) => (
                  <Link
                    key={photo.id}
                    href={`/gallery/${photo.slug}`}
                    className="group relative aspect-[4/3] overflow-hidden bg-[#121212]"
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
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
