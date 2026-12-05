import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { DEFAULT_SITE_CONFIG } from "@/lib/defaults";
import type {
  Article,
  Category,
  Collection,
  Photograph,
  SiteConfig,
  Video,
} from "@/types/database";

export async function getSiteConfig(): Promise<SiteConfig> {
  if (!isSupabaseServerConfigured()) return DEFAULT_SITE_CONFIG;

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("website_settings")
      .select("setting_value")
      .eq("setting_key", "site_config")
      .single();

    if (error || !data?.setting_value) return DEFAULT_SITE_CONFIG;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...(data.setting_value as Partial<SiteConfig>),
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });
    return (data as Category[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublishedPhotographs(options?: {
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  monochromeOnly?: boolean;
  page?: number;
  limit?: number;
}): Promise<{ items: Photograph[]; total: number }> {
  if (!isSupabaseServerConfigured()) return { items: [], total: 0 };

  const page = options?.page ?? 1;
  const limit = options?.limit ?? 24;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    const supabase = await createServerSupabaseClient();

    let categoryId: string | null = null;
    if (options?.categorySlug && options.categorySlug !== "all") {
      const { data: cat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", options.categorySlug)
        .single();
      categoryId = cat?.id ?? null;
      if (!categoryId) return { items: [], total: 0 };
    }

    let query = supabase
      .from("photographs")
      .select("*, category:categories(*)", { count: "exact" })
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (categoryId) query = query.eq("category_id", categoryId);
    if (options?.featuredOnly) query = query.eq("is_featured", true);
    if (options?.monochromeOnly) query = query.eq("is_monochrome", true);
    if (options?.search?.trim()) {
      const q = options.search.trim();
      query = query.or(
        `title.ilike.%${q}%,location.ilike.%${q}%,description.ilike.%${q}%,camera.ilike.%${q}%`
      );
    }

    const { data, count } = await query.range(from, to);
    return {
      items: (data as Photograph[]) ?? [],
      total: count ?? 0,
    };
  } catch {
    return { items: [], total: 0 };
  }
}

export async function getPhotoOfTheWeek(): Promise<Photograph | null> {
  if (!isSupabaseServerConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("photographs")
      .select("*, category:categories(*)")
      .eq("status", "published")
      .eq("is_photo_of_week", true)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return (data as Photograph) ?? null;
  } catch {
    return null;
  }
}

export async function getPhotographBySlug(slug: string): Promise<Photograph | null> {
  if (!isSupabaseServerConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("photographs")
      .select("*, category:categories(*)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    return (data as Photograph) ?? null;
  } catch {
    return null;
  }
}

export async function getRelatedPhotographs(
  photograph: Photograph,
  limit = 4
): Promise<Photograph[]> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("photographs")
      .select("*, category:categories(*)")
      .eq("status", "published")
      .neq("id", photograph.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (photograph.category_id) {
      query = query.eq("category_id", photograph.category_id);
    }

    const { data } = await query;
    return (data as Photograph[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublishedArticles(limit?: number): Promise<Article[]> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("articles")
      .select("*, category:categories(*)")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as Article[]) ?? [];
  } catch {
    return [];
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (!isSupabaseServerConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("articles")
      .select("*, category:categories(*)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    return (data as Article) ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedVideos(limit?: number): Promise<Video[]> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("videos")
      .select("*, category:categories(*)")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as Video[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublishedCollections(limit?: number): Promise<Collection[]> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("collections")
      .select(
        "*, collection_photographs(display_order, photograph:photographs(*, category:categories(*)))"
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (limit) query = query.limit(limit);
    const { data } = await query;

    if (!data) return [];

    return data.map((col: Record<string, unknown>) => {
      const links = (col.collection_photographs as Array<{
        display_order: number;
        photograph: Photograph | null;
      }>) ?? [];

      const photographs = links
        .filter((l) => l.photograph && l.photograph.status === "published")
        .sort((a, b) => a.display_order - b.display_order)
        .map((l) => l.photograph as Photograph);

      return {
        ...(col as unknown as Collection),
        photographs,
        photograph_count: photographs.length,
      };
    });
  } catch {
    return [];
  }
}

export async function getPublishedCollectionBySlug(slug: string): Promise<Collection | null> {
  if (!isSupabaseServerConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("collections")
      .select(
        "*, collection_photographs(display_order, photograph:photographs(*, category:categories(*)))"
      )
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (!data) return null;

    const links = (data.collection_photographs as Array<{
      display_order: number;
      photograph: Photograph | null;
    }>) ?? [];

    const photographs = links
      .filter((l) => l.photograph && l.photograph.status === "published")
      .sort((a, b) => a.display_order - b.display_order)
      .map((l) => l.photograph as Photograph);

    return {
      ...(data as unknown as Collection),
      photographs,
      photograph_count: photographs.length,
    };
  } catch {
    return null;
  }
}
