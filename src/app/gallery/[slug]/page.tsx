import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Camera, MapPin } from "lucide-react";
import {
  getPhotographBySlug,
  getRelatedPhotographs,
  getSiteConfig,
} from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { PublicLayout } from "@/components/public/PublicLayout";
import { BeforeAfterSlider } from "@/components/public/BeforeAfterSlider";
import { ShareButton } from "@/components/public/ShareButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const photo = await getPhotographBySlug(slug);
  if (!photo) return { title: "Photograph Not Found" };

  return {
    title: photo.title,
    description: photo.description || photo.caption || photo.title,
    openGraph: {
      title: photo.title,
      description: photo.description || photo.title,
      images: [{ url: photo.image_url }],
    },
  };
}

export default async function PhotographDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, photo] = await Promise.all([
    getSiteConfig(),
    getPhotographBySlug(slug),
  ]);

  if (!photo) notFound();

  const related = await getRelatedPhotographs(photo, 4);

  const exifItems = [
    { label: "Camera", value: photo.camera },
    { label: "Lens", value: photo.lens },
    { label: "Aperture", value: photo.aperture },
    { label: "Shutter Speed", value: photo.shutter_speed },
    { label: "ISO", value: photo.iso },
  ].filter((item) => Boolean(item.value));

  return (
    <PublicLayout config={config}>
      <article className="mx-auto max-w-7xl px-6 pb-24 pt-28 lg:px-10">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Gallery</span>
          </Link>
          <ShareButton title={photo.title} text={photo.description || undefined} />
        </div>

        {/* High-Resolution Photograph */}
        <div className="overflow-hidden border border-[#292929] bg-[#121212]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.image_url}
            alt={photo.title}
            className="mx-auto max-h-[82vh] w-auto max-w-full object-contain"
          />
        </div>
        {photo.caption && (
          <p className="mt-3 text-center text-xs tracking-wide text-[#686868]">
            {photo.caption}
          </p>
        )}

        {/* Title, Story & EXIF */}
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div className="space-y-3">
              {photo.category?.name && (
                <span className="text-xs uppercase tracking-[0.22em] text-[#686868]">
                  {photo.category.name}
                </span>
              )}
              <h1 className="font-serif text-4xl font-light text-white sm:text-5xl">
                {photo.title}
              </h1>
              {photo.description && (
                <p className="text-base leading-relaxed text-[#A0A0A0]">
                  {photo.description}
                </p>
              )}
            </div>

            {photo.story && (
              <div className="space-y-4 border-t border-[#292929] pt-8">
                <h2 className="text-xs uppercase tracking-[0.22em] text-white">
                  Behind the Lens
                </h2>
                <p className="whitespace-pre-line text-base leading-loose text-[#D4D4D4]">
                  {photo.story}
                </p>
              </div>
            )}

            {photo.before_image_url && (
              <div className="border-t border-[#292929] pt-8">
                <BeforeAfterSlider
                  beforeUrl={photo.before_image_url}
                  afterUrl={photo.image_url}
                  title={photo.title}
                />
              </div>
            )}
          </div>

          {/* Metadata & EXIF Panel */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="border border-[#292929] bg-[#121212] p-6 space-y-5">
              <h2 className="text-xs uppercase tracking-[0.22em] text-white">
                Field Notes &amp; EXIF
              </h2>

              <div className="space-y-3 border-b border-[#292929] pb-5 text-sm">
                {photo.location && (
                  <div className="flex items-center gap-3 text-[#A0A0A0]">
                    <MapPin className="h-4 w-4 text-[#686868]" />
                    <span>{photo.location}</span>
                  </div>
                )}
                {photo.capture_date && (
                  <div className="flex items-center gap-3 text-[#A0A0A0]">
                    <Calendar className="h-4 w-4 text-[#686868]" />
                    <span>{formatDate(photo.capture_date)}</span>
                  </div>
                )}
              </div>

              {exifItems.length > 0 ? (
                <dl className="grid grid-cols-2 gap-4">
                  {exifItems.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <dt className="text-[10px] uppercase tracking-[0.18em] text-[#686868]">
                        {item.label}
                      </dt>
                      <dd className="font-mono text-xs text-white">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="flex items-center gap-2 text-xs text-[#686868]">
                  <Camera className="h-4 w-4" />
                  <span>EXIF metadata not recorded for this frame.</span>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Related Photographs */}
        {related.length > 0 && (
          <section className="mt-24 border-t border-[#292929] pt-16">
            <h2 className="mb-8 font-serif text-3xl font-light text-white">
              Related Photographs
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/gallery/${item.slug}`}
                  className="group block space-y-2"
                >
                  <div className="aspect-[4/5] overflow-hidden border border-[#292929] bg-[#181818]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail_url || item.image_url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-serif text-lg text-white group-hover:text-[#A0A0A0]">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicLayout>
  );
}
