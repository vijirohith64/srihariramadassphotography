import type { ReactNode } from "react";
import {
  getCategories,
  getPublishedArticles,
  getPublishedCollections,
} from "@/lib/queries";
import { SidebarNav } from "@/components/public/SidebarNav";
import { Footer } from "@/components/public/Footer";
import type { SiteConfig } from "@/types/database";

export async function PublicLayout({
  config,
  children,
}: {
  config: SiteConfig;
  children: ReactNode;
}) {
  const [collections, articles, categories] = await Promise.all([
    getPublishedCollections(12),
    getPublishedArticles(8),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <SidebarNav
        config={config}
        collections={collections}
        articles={articles}
        categories={categories}
      />

      <div className="flex min-h-screen flex-col pt-16 lg:pl-64 lg:pt-0">
        <main className="flex-1">{children}</main>
        <Footer config={config} />
      </div>
    </div>
  );
}
