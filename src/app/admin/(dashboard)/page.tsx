import Link from "next/link";
import { Camera, FileText, Film, FolderKanban, Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { ContactMessage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabaseClient();

  const [photosRes, videosRes, articlesRes, collectionsRes, messagesRes] =
    await Promise.all([
      supabase.from("photographs").select("id, status"),
      supabase.from("videos").select("id, status"),
      supabase.from("articles").select("id, status"),
      supabase.from("collections").select("id, status"),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const photos = photosRes.data ?? [];
  const videos = videosRes.data ?? [];
  const articles = articlesRes.data ?? [];
  const collections = collectionsRes.data ?? [];
  const messages = (messagesRes.data as ContactMessage[]) ?? [];

  const allItems = [...photos, ...videos, ...articles, ...collections];
  const publishedCount = allItems.filter((i) => i.status === "published").length;
  const draftCount = allItems.filter((i) => i.status === "draft").length;

  const stats = [
    {
      label: "Total Photographs",
      value: photos.length,
      href: "/admin/photographs",
      icon: Camera,
    },
    {
      label: "Total Videos",
      value: videos.length,
      href: "/admin/videos",
      icon: Film,
    },
    {
      label: "Total Articles",
      value: articles.length,
      href: "/admin/articles",
      icon: FileText,
    },
    {
      label: "Total Collections",
      value: collections.length,
      href: "/admin/collections",
      icon: FolderKanban,
    },
    {
      label: "Published Content",
      value: publishedCount,
      href: "/admin/photographs",
      icon: null,
    },
    {
      label: "Draft Content",
      value: draftCount,
      href: "/admin/photographs",
      icon: null,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#292929] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
            Studio Overview
          </p>
          <h1 className="mt-1 font-serif text-4xl font-light text-white">
            Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/photographs"
            className="inline-flex items-center gap-2 border border-white bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#080808] hover:bg-transparent hover:text-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Upload Photographs</span>
          </Link>
          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-2 border border-[#292929] bg-[#121212] px-4 py-2 text-xs uppercase tracking-[0.16em] text-white hover:border-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Write Story</span>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="border border-[#292929] bg-[#121212] p-6 transition-colors hover:border-[#686868]"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-[#686868]">
              {stat.label}
            </p>
            <p className="mt-3 font-serif text-4xl font-light text-white">
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Recent Contact Messages */}
      <section className="border border-[#292929] bg-[#121212] p-6 space-y-5">
        <h2 className="text-xs uppercase tracking-[0.2em] text-white">
          Recent Contact Inquiries
        </h2>

        {messages.length === 0 ? (
          <p className="text-sm text-[#686868]">No contact messages received yet.</p>
        ) : (
          <div className="divide-y divide-[#292929]">
            {messages.map((msg) => (
              <div key={msg.id} className="py-4 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-white">
                    {msg.name}{" "}
                    <span className="font-normal text-[#686868]">
                      ({msg.email})
                    </span>
                  </p>
                  <span className="text-xs text-[#686868]">
                    {formatDate(msg.created_at)}
                  </span>
                </div>
                {msg.subject && (
                  <p className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    {msg.subject}
                  </p>
                )}
                <p className="text-sm text-[#A0A0A0]">{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
