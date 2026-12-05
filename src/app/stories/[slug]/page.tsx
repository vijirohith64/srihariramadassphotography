import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getArticleBySlug, getSiteConfig } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { PublicLayout } from "@/components/public/PublicLayout";
import { TiptapRenderer } from "@/components/public/TiptapRenderer";
import { ShareButton } from "@/components/public/ShareButton";
import { ArticleReaderClient } from "@/components/public/ArticleReaderClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Story Not Found" };

  return {
    title: article.seo_title || article.title,
    description: article.seo_description || article.subtitle || article.title,
    openGraph: {
      title: article.seo_title || article.title,
      description: article.seo_description || article.subtitle || article.title,
      images: article.cover_image ? [{ url: article.cover_image }] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, article] = await Promise.all([
    getSiteConfig(),
    getArticleBySlug(slug),
  ]);

  if (!article) notFound();

  return (
    <PublicLayout config={config}>
      <article className="mx-auto max-w-4xl px-6 pb-24 pt-28 lg:px-10">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/stories"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A0A0A0] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Stories</span>
          </Link>
          <ShareButton title={article.title} text={article.subtitle || undefined} />
        </div>

        <header className="space-y-5 border-b border-[#292929] pb-10">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#686868]">
            {article.category?.name && <span>{article.category.name}</span>}
            <span>•</span>
            <span>{article.reading_time} min read</span>
            <span>•</span>
            <span>{formatDate(article.published_at || article.created_at)}</span>
          </div>
          <h1 className="font-serif text-4xl font-light leading-tight text-white sm:text-6xl">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="text-lg leading-relaxed text-[#A0A0A0]">
              {article.subtitle}
            </p>
          )}
        </header>

        {article.cover_image && (
          <div className="my-10 overflow-hidden border border-[#292929] bg-[#121212]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.cover_image}
              alt={article.title}
              className="w-full object-cover"
            />
          </div>
        )}

        <ArticleReaderClient title={article.title}>
          <div className="mx-auto max-w-3xl">
            <TiptapRenderer content={article.content} />
          </div>
        </ArticleReaderClient>
      </article>
    </PublicLayout>
  );
}
