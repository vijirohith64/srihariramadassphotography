import type { MetadataRoute } from "next";
import {
  getPublishedArticles,
  getPublishedCollections,
  getPublishedPhotographs,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/gallery",
    "/stories",
    "/films",
    "/collections",
    "/current-work",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const [photosRes, articles, collections] = await Promise.all([
    getPublishedPhotographs({ limit: 200 }),
    getPublishedArticles(200),
    getPublishedCollections(200),
  ]);

  const photoRoutes = photosRes.items.map((p) => ({
    url: `${baseUrl}/gallery/${p.slug}`,
    lastModified: new Date(p.updated_at),
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${baseUrl}/stories/${a.slug}`,
    lastModified: new Date(a.updated_at),
  }));

  const collectionRoutes = collections.map((c) => ({
    url: `${baseUrl}/collections/${c.slug}`,
    lastModified: new Date(c.updated_at),
  }));

  return [...staticRoutes, ...photoRoutes, ...articleRoutes, ...collectionRoutes];
}
