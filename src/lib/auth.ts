import { redirect } from "next/navigation";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function getAdminUser(): Promise<{
  user: { id: string; email?: string } | null;
  profile: Profile | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { user: null, profile: null };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .eq("role", "admin")
    .single();

  if (!profile) {
    return { user: null, profile: null };
  }

  return { user, profile: profile as Profile };
}

export async function requireAdmin() {
  const { user, profile } = await getAdminUser();
  if (!user || !profile) {
    redirect("/admin/login");
  }
  return { user, profile };
}
