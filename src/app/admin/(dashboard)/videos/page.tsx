import { createServerSupabaseClient } from "@/lib/supabase/server";
import { VideosManager } from "@/components/admin/VideosManager";
import type { Category, Video } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  const supabase = await createServerSupabaseClient();
  const [videosRes, catsRes] = await Promise.all([
    supabase
      .from("videos")
      .select("*, category:categories(*)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name", { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          Motion Archive
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Videos &amp; Films
        </h1>
      </div>

      <VideosManager
        initialVideos={(videosRes.data as Video[]) ?? []}
        categories={(catsRes.data as Category[]) ?? []}
      />
    </div>
  );
}
