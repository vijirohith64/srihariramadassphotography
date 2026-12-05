import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles, getSiteConfig } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { PublicLayout } from "@/components/public/PublicLayout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Stories",
  description: "Visual essays, field notes, and the stories behind the photographs.",
};

export default async function StoriesPage() {
  const [config, articles] = await Promise.all([
    getSiteConfig(),
    getPublishedArticles(),
  ]);

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-10">
        <div className="mb-14 max-w-2xl space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
            Editorial Journal
          </p>
          <h1 className="font-serif text-5xl font-light text-white sm:text-6xl">
            Stories
          </h1>
          <p className="text-sm leading-relaxed text-[#A0A0A0]">
            Long-form essays, field dispatches, and reflections on patience,
            light, and the craft of visual storytelling.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="border border-[#292929] bg-[#121212] p-16 text-center">
            <p className="font-serif text-2xl text-white">No Stories Published Yet</p>
            <p className="mt-2 text-sm text-[#A0A0A0]">
              New editorial essays will appear here once published.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Lead Story */}
            <Link
              href={`/stories/${articles[0].slug}`}
              className="group grid items-center gap-8 border border-[#292929] bg-[#121212] p-6 transition-colors hover:border-[#686868] lg:grid-cols-12 lg:p-8"
            >
              {articles[0].cover_image && (
                <div className="aspect-[16/10] overflow-hidden bg-[#181818] lg:col-span-7">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={articles[0].cover_image}
                    alt={articles[0].title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div
                className={`space-y-4 ${
                  articles[0].cover_image ? "lg:col-span-5" : "lg:col-span-12"
                }`}
              >
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#686868]">
                  {articles[0].category?.name && (
                    <span>{articles[0].category.name}</span>
                  )}
                  <span>•</span>
                  <span>{articles[0].reading_time} min read</span>
                </div>
                <h2 className="font-serif text-3xl font-light text-white sm:text-4xl group-hover:text-[#A0A0A0] transition-colors">
                  {articles[0].title}
                </h2>
                {articles[0].subtitle && (
                  <p className="text-sm leading-relaxed text-[#A0A0A0]">
                    {articles[0].subtitle}
                  </p>
                )}
                <p className="text-xs text-[#686868]">
                  {formatDate(articles[0].published_at || articles[0].created_at)}
                </p>
              </div>
            </Link>

            {/* Remaining Grid */}
            {articles.length > 1 && (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {articles.slice(1).map((article) => (
                  <Link
                    key={article.id}
                    href={`/stories/${article.slug}`}
                    className="group flex flex-col border border-[#292929] bg-[#181818] transition-colors hover:border-[#686868]"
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
                    <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-[#686868]">
                          {article.category?.name && <span>{article.category.name}</span>}
                          <span>•</span>
                          <span>{article.reading_time} min read</span>
                        </div>
                        <h3 className="font-serif text-2xl text-white group-hover:text-[#A0A0A0] transition-colors">
                          {article.title}
                        </h3>
                        {article.subtitle && (
                          <p className="line-clamp-2 text-sm text-[#A0A0A0]">
                            {article.subtitle}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-[#686868]">
                        {formatDate(article.published_at || article.created_at)}
                      </p>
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
