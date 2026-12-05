import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedCollections, getSiteConfig } from "@/lib/queries";
import { PublicLayout } from "@/components/public/PublicLayout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description: "Curated thematic photography series and visual portfolios.",
};

export default async function CollectionsPage() {
  const [config, collections] = await Promise.all([
    getSiteConfig(),
    getPublishedCollections(),
  ]);

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-10">
        <div className="mb-14 max-w-2xl space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
            Curated Series
          </p>
          <h1 className="font-serif text-5xl font-light text-white sm:text-6xl">
            Collections
          </h1>
          <p className="text-sm leading-relaxed text-[#A0A0A0]">
            Cohesive bodies of work gathered around a single habitat, mood, or
            tonal study.
          </p>
        </div>

        {collections.length === 0 ? (
          <div className="border border-[#292929] bg-[#121212] p-16 text-center">
            <p className="font-serif text-2xl text-white">No Collections Yet</p>
            <p className="mt-2 text-sm text-[#A0A0A0]">
              Curated collections created in the Admin Dashboard will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group block border border-[#292929] bg-[#121212] transition-colors hover:border-[#686868]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#181818]">
                  {collection.cover_image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={collection.cover_image}
                      alt={collection.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-7 space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#686868]">
                    {collection.photograph_count ?? 0} Photographs
                  </p>
                  <h2 className="font-serif text-3xl text-white group-hover:text-[#A0A0A0] transition-colors">
                    {collection.title}
                  </h2>
                  {collection.description && (
                    <p className="text-sm leading-relaxed text-[#A0A0A0]">
                      {collection.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
