import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PhotographsManager } from "@/components/admin/PhotographsManager";
import type { Category, Photograph } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPhotographsPage() {
  const supabase = await createServerSupabaseClient();
  const [photosRes, catsRes] = await Promise.all([
    supabase
      .from("photographs")
      .select("*, category:categories(*)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name", { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          Media Library
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Photographs
        </h1>
      </div>

      <PhotographsManager
        initialPhotographs={(photosRes.data as Photograph[]) ?? []}
        categories={(catsRes.data as Category[]) ?? []}
      />
    </div>
  );
}
