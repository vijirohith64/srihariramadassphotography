"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { optimizeImageForUpload, validateImageFile } from "@/lib/image-optimizer";
import { calculateReadingTime, formatDate, slugify } from "@/lib/utils";
import { TiptapEditor } from "@/components/admin/TiptapEditor";
import type { Article, Category, ContentStatus, TiptapNode } from "@/types/database";

const EMPTY_DOC: TiptapNode = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export function ArticlesManager({
  initialArticles,
  categories,
}: {
  initialArticles: Article[];
  categories: Category[];
}) {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverStoragePath, setCoverStoragePath] = useState<string | null>(null);
  const [content, setContent] = useState<TiptapNode>(EMPTY_DOC);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [status, setStatus] = useState<ContentStatus>("draft");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setSubtitle("");
    setSlug("");
    setCategoryId("");
    setCoverImage("");
    setCoverStoragePath(null);
    setContent(EMPTY_DOC);
    setSeoTitle("");
    setSeoDescription("");
    setStatus("draft");
    setError(null);
  }

  function openEdit(article: Article) {
    setEditing(article);
    setTitle(article.title);
    setSubtitle(article.subtitle || "");
    setSlug(article.slug);
    setCategoryId(article.category_id || "");
    setCoverImage(article.cover_image || "");
    setCoverStoragePath(article.cover_storage_path);
    setContent(article.content || EMPTY_DOC);
    setSeoTitle(article.seo_title || "");
    setSeoDescription(article.seo_description || "");
    setStatus(article.status);
    setShowEditor(true);
    setError(null);
  }

  async function handleCoverUpload(file: File) {
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    const supabase = createClient();
    const optimized = await optimizeImageForUpload(file);
    const path = `article-cover-${Date.now()}.${optimized.displayExtension}`;

    const { error: upErr } = await supabase.storage
      .from("photographs")
      .upload(path, optimized.displayBlob, {
        contentType: optimized.displayMimeType,
      });

    if (upErr) {
      setError(upErr.message);
      return;
    }

    const { data } = supabase.storage.from("photographs").getPublicUrl(path);
    setCoverImage(data.publicUrl);
    setCoverStoragePath(path);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    setError(null);

    const supabase = createClient();
    const finalSlug = slug.trim()
      ? slugify(slug)
      : `${slugify(title)}-${Date.now().toString().slice(-4)}`;
    const readingTime = calculateReadingTime(content);

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      slug: finalSlug,
      category_id: categoryId || null,
      cover_image: coverImage.trim() || null,
      cover_storage_path: coverStoragePath,
      content,
      seo_title: seoTitle.trim() || null,
      seo_description: seoDescription.trim() || null,
      reading_time: readingTime,
      status,
      published_at:
        status === "published"
          ? editing?.published_at || new Date().toISOString()
          : null,
    };

    try {
      if (editing) {
        const { data, error: err } = await supabase
          .from("articles")
          .update(payload)
          .eq("id", editing.id)
          .select("*, category:categories(*)")
          .single();
        if (err) throw err;
        setArticles((prev) =>
          prev.map((a) => (a.id === editing.id ? (data as Article) : a))
        );
      } else {
        const { data, error: err } = await supabase
          .from("articles")
          .insert(payload)
          .select("*, category:categories(*)")
          .single();
        if (err) throw err;
        setArticles((prev) => [data as Article, ...prev]);
      }

      resetForm();
      setShowEditor(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(article: Article) {
    const nextStatus: ContentStatus =
      article.status === "published" ? "draft" : "published";
    const supabase = createClient();
    const { data } = await supabase
      .from("articles")
      .update({
        status: nextStatus,
        published_at:
          nextStatus === "published"
            ? article.published_at || new Date().toISOString()
            : null,
      })
      .eq("id", article.id)
      .select("*, category:categories(*)")
      .single();

    if (data) {
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? (data as Article) : a))
      );
      router.refresh();
    }
  }

  async function handleDelete(article: Article) {
    if (!confirm(`Delete story "${article.title}"?`)) return;
    const supabase = createClient();
    if (article.cover_storage_path) {
      await supabase.storage
        .from("photographs")
        .remove([article.cover_storage_path]);
    }
    await supabase.from("articles").delete().eq("id", article.id);
    setArticles((prev) => prev.filter((a) => a.id !== article.id));
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowEditor((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 border border-white bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#080808] hover:bg-transparent hover:text-white transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showEditor ? "Close Editor" : "Write New Story"}</span>
        </button>
      </div>

      {showEditor && (
        <form
          onSubmit={handleSubmit}
          className="border border-[#292929] bg-[#121212] p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h2 className="text-xs uppercase tracking-[0.2em] text-white">
              {editing ? "Edit Story" : "New Story"}
            </h2>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowEditor(false);
              }}
              className="text-[#A0A0A0] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && (
            <div className="border border-red-900/60 bg-red-950/30 px-4 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Article Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editing) setSlug(slugify(e.target.value));
                }}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 font-mono text-xs text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Subtitle / Short Description
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Cover Photograph
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCoverUpload(f);
                }}
                className="w-full text-xs text-[#A0A0A0]"
              />
            </div>
          </div>

          {coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt="Cover preview"
              className="h-40 w-full border border-[#292929] object-cover"
            />
          )}

          {/* Tiptap Rich Text Editor */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
              Story Content
            </label>
            <TiptapEditor
              key={editing?.id || "new-article"}
              content={content}
              onChange={setContent}
            />
          </div>

          {/* SEO Fields */}
          <div className="grid gap-4 border-t border-[#292929] pt-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                SEO Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                SEO Description
              </label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="border border-white bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#080808] hover:bg-transparent hover:text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : editing ? "Update Story" : "Save Story"}
            </button>
          </div>
        </form>
      )}

      {/* Articles List */}
      {articles.length === 0 ? (
        <div className="border border-[#292929] bg-[#121212] p-12 text-center text-sm text-[#686868]">
          No articles written yet.
        </div>
      ) : (
        <div className="divide-y divide-[#292929] border border-[#292929] bg-[#121212]">
          {articles.map((article) => (
            <div
              key={article.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] ${
                      article.status === "published"
                        ? "bg-white text-[#080808]"
                        : "bg-[#181818] text-[#A0A0A0] border border-[#292929]"
                    }`}
                  >
                    {article.status}
                  </span>
                  <span className="text-xs text-[#686868]">
                    {article.reading_time} min read •{" "}
                    {formatDate(article.published_at || article.created_at)}
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-white">{article.title}</h3>
                {article.subtitle && (
                  <p className="text-xs text-[#A0A0A0]">{article.subtitle}</p>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => toggleStatus(article)}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A0A0A0] hover:text-white"
                >
                  {article.status === "published" ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(article)}
                  className="p-1.5 text-[#A0A0A0] hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(article)}
                  className="p-1.5 text-[#A0A0A0] hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
