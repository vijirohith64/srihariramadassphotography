import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ slug: null });
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("photographs")
    .select("slug")
    .eq("status", "published")
    .limit(50);

  if (!data || data.length === 0) {
    return NextResponse.json({ slug: null });
  }

  const randomIndex = Math.floor(Math.random() * data.length);
  return NextResponse.json({ slug: data[randomIndex].slug });
}
