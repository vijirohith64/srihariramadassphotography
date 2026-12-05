import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          Taxonomy
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Categories
        </h1>
      </div>

      <CategoriesManager initialCategories={(data as Category[]) ?? []} />
    </div>
  );
}
