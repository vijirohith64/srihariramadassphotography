import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import {
  getPhotoOfTheWeek,
  getPublishedArticles,
  getPublishedCollections,
  getPublishedPhotographs,
  getPublishedVideos,
  getSiteConfig,
} from "@/lib/queries";
import { SHOWCASE_PHOTOGRAPHS } from "@/lib/defaults";
import { formatDate } from "@/lib/utils";
import { PublicLayout } from "@/components/public/PublicLayout";
import { HomeExhibitionGrid } from "@/components/public/HomeExhibitionGrid";
import { FadeIn } from "@/components/public/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    config,
    photoOfWeek,
    featuredResult,
    latestArticles,
    featuredVideos,
    collections,
  ] = await Promise.all([
    getSiteConfig(),
    getPhotoOfTheWeek(),
    getPublishedPhotographs({ featuredOnly: true, limit: 6 }),
    getPublishedArticles(3),
    getPublishedVideos(2),
    getPublishedCollections(4),
  ]);

  const dbPhotos =
    featuredResult.items.length > 0
      ? featuredResult.items
      : (await getPublishedPhotographs({ limit: 6 })).items;

  const isShowcaseFallback = dbPhotos.length === 0;
  const exhibitionPhotos = isShowcaseFallback ? SHOWCASE_PHOTOGRAPHS : dbPhotos;

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        {/* Centered Editorial Title */}
        <header className="mb-9 text-center">
          <h1 className="font-sans text-lg font-medium tracking-[0.28em] text-white uppercase sm:text-xl">
            {config.site_title}
          </h1>
        </header>

        {/* Panoramic Lead Photograph + 3-Column Exhibition Grid */}
        <HomeExhibitionGrid
          heroImageUrl={config.hero_image_url}
          heroTitle={config.photographer_name}
          photographs={exhibitionPhotos}
          isShowcaseFallback={isShowcaseFallback}
        />

        {/* Editorial Intro Strip */}
        <section className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[#222222] pt-10 sm:flex-row sm:items-center">
          <p className="max-w-xl text-sm leading-relaxed text-[#A0A0A0]">
            {config.homepage_intro}
          </p>
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 border border-white bg-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#080808] transition-colors hover:bg-transparent hover:text-white"
            >
              <span>Explore Photography</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/current-work"
              className="inline-flex items-center border border-[#292929] px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-[#A0A0A0] transition-colors hover:border-white hover:text-white"
            >
              Current Work
            </Link>
          </div>
        </section>

        {/* Photo of the Week Spotlight */}
        {photoOfWeek && (
          <section className="mt-20 border-t border-[#222222] pt-14">
            <FadeIn>
              <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#A0A0A0]">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span>Photo of the Week</span>
              </div>
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <Link
                  href={`/gallery/${photoOfWeek.slug}`}
                  className="group block overflow-hidden bg-[#121212] lg:col-span-7"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoOfWeek.image_url}
                    alt={photoOfWeek.title}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </Link>
                <div className="space-y-4 lg:col-span-5">
                  {photoOfWeek.category?.name && (
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#686868]">
                      {photoOfWeek.category.name}
                    </span>
                  )}
                  <h2 className="font-serif text-3xl font-light text-white">
                    {photoOfWeek.title}
                  </h2>
                  {photoOfWeek.description && (
                    <p className="text-sm leading-relaxed text-[#A0A0A0]">
                      {photoOfWeek.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 font-mono text-[11px] text-[#686868]">
                    {photoOfWeek.camera && <span>{photoOfWeek.camera}</span>}
                    {photoOfWeek.aperture && <span>{photoOfWeek.aperture}</span>}
                    {photoOfWeek.shutter_speed && <span>{photoOfWeek.shutter_speed}</span>}
                    {photoOfWeek.iso && <span>ISO {photoOfWeek.iso}</span>}
                  </div>
                  <Link
                    href={`/gallery/${photoOfWeek.slug}`}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white underline underline-offset-8 hover:text-[#A0A0A0]"
                  >
                    <span>Read Behind the Lens</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          </section>
        )}

        {/* Latest Stories */}
        {latestArticles.length > 0 && (
          <section className="mt-20 border-t border-[#222222] pt-14">
            <FadeIn>
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[#686868]">
                    Editorial Journal
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-light text-white sm:text-4xl">
                    Latest Stories
                  </h2>
                </div>
                <Link
                  href="/stories"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] hover:text-white"
                >
                  <span>All Stories</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </FadeIn>

            <div className="grid gap-6 md:grid-cols-3">
              {latestArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/stories/${article.slug}`}
                  className="group flex flex-col bg-[#121212] transition-colors hover:bg-[#181818]"
                >
                  {article.cover_image && (
                    <div className="aspect-[16/10] overflow-hidden bg-[#080808]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.cover_image}
                        alt={article.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#686868]">
                        {article.category?.name && <span>{article.category.name}</span>}
                        <span>•</span>
                        <span>{article.reading_time} min read</span>
                      </div>
                      <h3 className="font-serif text-xl text-white group-hover:text-[#A0A0A0] transition-colors">
                        {article.title}
                      </h3>
                    </div>
                    <p className="text-[11px] text-[#686868]">
                      {formatDate(article.published_at || article.created_at)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured Films */}
        {featuredVideos.length > 0 && (
          <section className="mt-20 border-t border-[#222222] pt-14">
            <FadeIn>
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[#686868]">
                    Motion Studies
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-light text-white sm:text-4xl">
                    Featured Films
                  </h2>
                </div>
                <Link
                  href="/films"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] hover:text-white"
                >
                  <span>All Films</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </FadeIn>

            <div className="grid gap-6 md:grid-cols-2">
              {featuredVideos.map((video) => (
                <Link key={video.id} href="/films" className="group block space-y-3">
                  <div className="relative aspect-video overflow-hidden bg-[#121212]">
                    {video.thumbnail_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={video.thumbnail_url}
                        alt={video.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-[#080808]/75 text-white transition-transform group-hover:scale-110">
                        <Play className="h-4 w-4 fill-white" />
                      </div>
                    </div>
                  </div>
                  <h3 className="font-serif text-xl text-white">{video.title}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Photography Collections */}
        {collections.length > 0 && (
          <section className="mt-20 border-t border-[#222222] pt-14">
            <FadeIn>
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[#686868]">
                    Curated Series
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-light text-white sm:text-4xl">
                    Collections
                  </h2>
                </div>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] hover:text-white"
                >
                  <span>Explore All</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </FadeIn>

            <div className="grid gap-3 sm:grid-cols-2">
              {collections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="group relative block aspect-[16/10] overflow-hidden bg-[#121212]"
                >
                  {collection.cover_image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={collection.cover_image}
                      alt={collection.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#A0A0A0]">
                      {collection.photograph_count ?? 0} Photographs
                    </p>
                    <h3 className="mt-1 font-serif text-2xl text-white">
                      {collection.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* About Section */}
        <section className="mt-20 border-t border-[#222222] pt-14">
          <FadeIn>
            <div className="grid items-center gap-10 lg:grid-cols-12">
              {config.profile_image_url && (
                <div className="lg:col-span-4">
                  <div className="aspect-[4/5] overflow-hidden bg-[#121212]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={config.profile_image_url}
                      alt={config.photographer_name}
                      loading="lazy"
                      className="h-full w-full object-cover grayscale"
                    />
                  </div>
                </div>
              )}
              <div
                className={`space-y-5 ${
                  config.profile_image_url ? "lg:col-span-8 lg:pl-4" : "lg:col-span-12"
                }`}
              >
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#686868]">
                  Behind the Camera
                </p>
                <h2 className="font-serif text-3xl font-light text-white sm:text-4xl">
                  {config.photographer_name}
                </h2>
                <p className="whitespace-pre-line text-sm leading-loose text-[#A0A0A0]">
                  {config.biography}
                </p>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border border-[#292929] px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
                >
                  <span>Biography &amp; Gear</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </section>
      </div>
    </PublicLayout>
  );
}
