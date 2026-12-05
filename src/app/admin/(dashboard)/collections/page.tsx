import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CollectionsManager } from "@/components/admin/CollectionsManager";
import type { Collection, Photograph } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  const supabase = await createServerSupabaseClient();
  const [colsRes, photosRes] = await Promise.all([
    supabase
      .from("collections")
      .select("*, collection_photographs(display_order, photograph:photographs(*))")
      .order("created_at", { ascending: false }),
    supabase
      .from("photographs")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const collections: Collection[] = (colsRes.data ?? []).map(
    (col: Record<string, unknown>) => {
      const links =
        (col.collection_photographs as Array<{
          display_order: number;
          photograph: Photograph | null;
        }>) ?? [];
      const photographs = links
        .filter((l) => l.photograph)
        .sort((a, b) => a.display_order - b.display_order)
        .map((l) => l.photograph as Photograph);

      return {
        ...(col as unknown as Collection),
        photographs,
        photograph_count: photographs.length,
      };
    }
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          Curated Series
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Collections
        </h1>
      </div>

      <CollectionsManager
        initialCollections={collections}
        allPhotographs={(photosRes.data as Photograph[]) ?? []}
      />
    </div>
  );
}
