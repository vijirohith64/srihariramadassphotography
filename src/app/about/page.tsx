import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedPhotographs, getSiteConfig } from "@/lib/queries";
import { PublicLayout } from "@/components/public/PublicLayout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "Biography, photography philosophy, journey, and field equipment.",
};

export default async function AboutPage() {
  const [config, selectedWorks] = await Promise.all([
    getSiteConfig(),
    getPublishedPhotographs({ featuredOnly: true, limit: 6 }),
  ]);

  const journeyLines = config.journey
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-10">
        {/* Biography */}
        <section className="grid items-start gap-12 lg:grid-cols-12">
          {config.profile_image_url && (
            <div className="lg:col-span-5">
              <div className="aspect-[4/5] overflow-hidden border border-[#292929] bg-[#121212]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={config.profile_image_url}
                  alt={config.photographer_name}
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            </div>
          )}

          <div
            className={`space-y-8 ${
              config.profile_image_url ? "lg:col-span-7 lg:pl-6" : "lg:col-span-12"
            }`}
          >
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
                The Photographer
              </p>
              <h1 className="font-serif text-5xl font-light text-white sm:text-6xl">
                {config.photographer_name}
              </h1>
            </div>

            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-[0.2em] text-white">
                Biography
              </h2>
              <p className="whitespace-pre-line text-base leading-loose text-[#A0A0A0]">
                {config.biography}
              </p>
            </div>

            <div className="space-y-4 border-t border-[#292929] pt-8">
              <h2 className="text-xs uppercase tracking-[0.2em] text-white">
                Photography Philosophy
              </h2>
              <blockquote className="border-l border-white pl-5 font-serif text-2xl font-light italic leading-relaxed text-white">
                {config.philosophy}
              </blockquote>
            </div>
          </div>
        </section>

        {/* Photography Journey Timeline */}
        {journeyLines.length > 0 && (
          <section className="mt-24 border-t border-[#292929] pt-16">
            <div className="mb-10 space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
                Chronology
              </p>
              <h2 className="font-serif text-4xl font-light text-white">
                Photography Journey
              </h2>
            </div>

            <div className="space-y-6 border-l border-[#292929] pl-6">
              {journeyLines.map((entry, idx) => {
                const [year, ...rest] = entry.split("—");
                return (
                  <div key={idx} className="relative">
                    <span className="absolute -left-[29px] top-1.5 h-2 w-2 rounded-full bg-white" />
                    {rest.length > 0 ? (
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                        <span className="font-mono text-xs text-white">
                          {year.trim()}
                        </span>
                        <p className="text-sm text-[#A0A0A0]">
                          {rest.join("—").trim()}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-[#A0A0A0]">{entry}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Camera Equipment */}
        {config.equipment && config.equipment.length > 0 && (
          <section className="mt-24 border-t border-[#292929] pt-16">
            <div className="mb-10 space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
                In the Field
              </p>
              <h2 className="font-serif text-4xl font-light text-white">
                Camera Equipment
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {config.equipment.map((group) => (
                <div
                  key={group.category}
                  className="border border-[#292929] bg-[#121212] p-6 space-y-4"
                >
                  <h3 className="text-xs uppercase tracking-[0.2em] text-white">
                    {group.category}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#A0A0A0]">
                    {group.items.map((item) => (
                      <li key={item} className="border-b border-[#292929]/60 pb-2 last:border-0 last:pb-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Selected Works */}
        {selectedWorks.items.length > 0 && (
          <section className="mt-24 border-t border-[#292929] pt-16">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
                  Portfolio Highlights
                </p>
                <h2 className="mt-2 font-serif text-4xl font-light text-white">
                  Selected Works
                </h2>
              </div>
              <Link
                href="/gallery"
                className="text-xs uppercase tracking-[0.2em] text-[#A0A0A0] hover:text-white"
              >
                View All
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {selectedWorks.items.map((photo) => (
                <Link
                  key={photo.id}
                  href={`/gallery/${photo.slug}`}
                  className="group block overflow-hidden border border-[#292929] bg-[#181818]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumbnail_url || photo.image_url}
                    alt={photo.title}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}
