import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import {
  getPublishedArticles,
  getPublishedPhotographs,
  getSiteConfig,
} from "@/lib/queries";
import { PublicLayout } from "@/components/public/PublicLayout";
import { FadeIn } from "@/components/public/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Current Work",
  description: "Ongoing photography projects, field dispatches, and work in progress.",
};

export default async function CurrentWorkPage() {
  const [config, recentPhotos, recentArticles] = await Promise.all([
    getSiteConfig(),
    getPublishedPhotographs({ limit: 3 }),
    getPublishedArticles(2),
  ]);

  const title = config.current_work_title || "Current Work";
  const subtitle = config.current_work_subtitle;
  const location = config.current_work_location;
  const status = config.current_work_status || "In Progress";
  const imageUrl = config.current_work_image_url;
  const description = config.current_work_description;

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <header className="mb-12 text-center space-y-3">
          <div className="inline-flex items-center gap-2 border border-[#292929] bg-[#121212] px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[#A0A0A0]">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <span>{status}</span>
          </div>
          <h1 className="font-serif text-4xl font-light tracking-wide text-white sm:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#A0A0A0]">
              {subtitle}
            </p>
          )}
          {location && (
            <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#686868]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{location}</span>
            </p>
          )}
        </header>

        {imageUrl && (
          <FadeIn>
            <div className="mb-12 aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-[#121212]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={title}
                className="h-full w-full object-cover"
              />
            </div>
          </FadeIn>
        )}

        {description && (
          <FadeIn>
            <section className="mx-auto max-w-3xl border-t border-[#222222] pt-10 space-y-4">
              <h2 className="text-[11px] uppercase tracking-[0.24em] text-[#686868]">
                Field Notes
              </h2>
              <p className="whitespace-pre-line text-base leading-loose text-[#D4D4D4]">
                {description}
              </p>
            </section>
          </FadeIn>
        )}

        {recentPhotos.items.length > 0 && (
          <section className="mt-20 border-t border-[#222222] pt-12 space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-2xl font-light text-white sm:text-3xl">
                Recent Frames
              </h2>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] hover:text-white"
              >
                <span>View Gallery</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {recentPhotos.items.map((photo) => (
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
                </Link>
              ))}
            </div>
          </section>
        )}

        {recentArticles.length > 0 && (
          <section className="mt-16 border-t border-[#222222] pt-12 space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-2xl font-light text-white sm:text-3xl">
                Related Dispatches
              </h2>
              <Link
                href="/stories"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] hover:text-white"
              >
                <span>All Stories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {recentArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/stories/${article.slug}`}
                  className="border border-[#292929] bg-[#121212] p-6 transition-colors hover:border-[#686868]"
                >
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#686868]">
                    {article.reading_time} min read
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-white">
                    {article.title}
                  </h3>
                  {article.subtitle && (
                    <p className="mt-2 text-xs text-[#A0A0A0]">
                      {article.subtitle}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}
