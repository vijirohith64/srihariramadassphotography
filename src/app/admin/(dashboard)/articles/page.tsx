import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ArticlesManager } from "@/components/admin/ArticlesManager";
import type { Article, Category } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const supabase = await createServerSupabaseClient();
  const [articlesRes, catsRes] = await Promise.all([
    supabase
      .from("articles")
      .select("*, category:categories(*)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name", { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          Editorial Stories
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Articles
        </h1>
      </div>

      <ArticlesManager
        initialArticles={(articlesRes.data as Article[]) ?? []}
        categories={(catsRes.data as Category[]) ?? []}
      />
    </div>
  );
}
