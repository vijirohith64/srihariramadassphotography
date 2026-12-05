"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { optimizeImageForUpload, validateImageFile } from "@/lib/image-optimizer";
import { slugify } from "@/lib/utils";
import type { Collection, ContentStatus, Photograph } from "@/types/database";

export function CollectionsManager({
  initialCollections,
  allPhotographs,
}: {
  initialCollections: Collection[];
  allPhotographs: Photograph[];
}) {
  const router = useRouter();
  const [collections, setCollections] = useState<Collection[]>(initialCollections);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverStoragePath, setCoverStoragePath] = useState<string | null>(null);
  const [status, setStatus] = useState<ContentStatus>("draft");
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setDescription("");
    setCoverImage("");
    setCoverStoragePath(null);
    setStatus("draft");
    setSelectedPhotoIds([]);
    setError(null);
  }

  function openEdit(col: Collection) {
    setEditing(col);
    setTitle(col.title);
    setSlug(col.slug);
    setDescription(col.description || "");
    setCoverImage(col.cover_image || "");
    setCoverStoragePath(col.cover_storage_path);
    setStatus(col.status);
    setSelectedPhotoIds((col.photographs ?? []).map((p) => p.id));
    setShowForm(true);
    setError(null);
  }

  async function handleCoverUpload(file: File) {
    const errMsg = validateImageFile(file);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    const supabase = createClient();
    const optimized = await optimizeImageForUpload(file);
    const path = `collection-cover-${Date.now()}.${optimized.displayExtension}`;

    const { error: upErr } = await supabase.storage
      .from("thumbnails")
      .upload(path, optimized.displayBlob, {
        contentType: optimized.displayMimeType,
      });
    if (upErr) {
      setError(upErr.message);
      return;
    }
    const { data } = supabase.storage.from("thumbnails").getPublicUrl(path);
    setCoverImage(data.publicUrl);
    setCoverStoragePath(path);
  }

  function togglePhoto(id: string) {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= selectedPhotoIds.length) return;
    const copy = [...selectedPhotoIds];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setSelectedPhotoIds(copy);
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

    try {
      let collectionId = editing?.id;

      if (editing) {
        const { error: upErr } = await supabase
          .from("collections")
          .update({
            title: title.trim(),
            slug: finalSlug,
            description: description.trim() || null,
            cover_image: coverImage.trim() || null,
            cover_storage_path: coverStoragePath,
            status,
          })
          .eq("id", editing.id);
        if (upErr) throw upErr;
      } else {
        const { data: inserted, error: insErr } = await supabase
          .from("collections")
          .insert({
            title: title.trim(),
            slug: finalSlug,
            description: description.trim() || null,
            cover_image: coverImage.trim() || null,
            cover_storage_path: coverStoragePath,
            status,
          })
          .select()
          .single();
        if (insErr) throw insErr;
        collectionId = inserted.id;
      }

      if (collectionId) {
        await supabase
          .from("collection_photographs")
          .delete()
          .eq("collection_id", collectionId);

        if (selectedPhotoIds.length > 0) {
          const rows = selectedPhotoIds.map((pid, idx) => ({
            collection_id: collectionId,
            photograph_id: pid,
            display_order: idx,
          }));
          const { error: linkErr } = await supabase
            .from("collection_photographs")
            .insert(rows);
          if (linkErr) throw linkErr;
        }
      }

      const selectedObjs = selectedPhotoIds
        .map((id) => allPhotographs.find((p) => p.id === id))
        .filter(Boolean) as Photograph[];

      if (editing) {
        setCollections((prev) =>
          prev.map((c) =>
            c.id === editing.id
              ? {
                  ...c,
                  title: title.trim(),
                  slug: finalSlug,
                  description: description.trim() || null,
                  cover_image: coverImage.trim() || null,
                  cover_storage_path: coverStoragePath,
                  status,
                  photographs: selectedObjs,
                  photograph_count: selectedObjs.length,
                }
              : c
          )
        );
      } else if (collectionId) {
        setCollections((prev) => [
          {
            id: collectionId,
            title: title.trim(),
            slug: finalSlug,
            description: description.trim() || null,
            cover_image: coverImage.trim() || null,
            cover_storage_path: coverStoragePath,
            status,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            photographs: selectedObjs,
            photograph_count: selectedObjs.length,
          },
          ...prev,
        ]);
      }

      resetForm();
      setShowForm(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save collection.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(col: Collection) {
    const nextStatus: ContentStatus =
      col.status === "published" ? "draft" : "published";
    const supabase = createClient();
    const { error: err } = await supabase
      .from("collections")
      .update({ status: nextStatus })
      .eq("id", col.id);

    if (!err) {
      setCollections((prev) =>
        prev.map((c) => (c.id === col.id ? { ...c, status: nextStatus } : c))
      );
      router.refresh();
    }
  }

  async function handleDelete(col: Collection) {
    if (!confirm(`Delete collection "${col.title}"?`)) return;
    const supabase = createClient();
    if (col.cover_storage_path) {
      await supabase.storage
        .from("thumbnails")
        .remove([col.cover_storage_path]);
    }
    await supabase.from("collections").delete().eq("id", col.id);
    setCollections((prev) => prev.filter((c) => c.id !== col.id));
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 border border-white bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#080808] hover:bg-transparent hover:text-white transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showForm ? "Close Form" : "New Collection"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-[#292929] bg-[#121212] p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h2 className="text-xs uppercase tracking-[0.2em] text-white">
              {editing ? "Edit Collection" : "Create Collection"}
            </h2>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editing) setSlug(slugify(e.target.value));
                }}
                placeholder="Into the Wild"
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 font-mono text-xs text-white focus:border-white focus:outline-none"
              />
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
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
              Cover Photograph
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCoverUpload(f);
                }}
                className="text-xs text-[#A0A0A0]"
              />
              {coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="h-16 w-24 border border-[#292929] object-cover"
                />
              )}
            </div>
          </div>

          {/* Select & Reorder Photographs */}
          <div className="grid gap-6 border-t border-[#292929] pt-5 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-wider text-white">
                Select Photographs ({allPhotographs.length} available)
              </h3>
              <div className="max-h-72 overflow-y-auto border border-[#292929] bg-[#080808] p-3 space-y-2">
                {allPhotographs.map((photo) => {
                  const checked = selectedPhotoIds.includes(photo.id);
                  return (
                    <label
                      key={photo.id}
                      className="flex items-center gap-3 p-1.5 hover:bg-[#121212] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePhoto(photo.id)}
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.thumbnail_url || photo.image_url}
                        alt={photo.title}
                        className="h-10 w-10 object-cover"
                      />
                      <span className="truncate text-xs text-white">
                        {photo.title}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-wider text-white">
                Display Order ({selectedPhotoIds.length} selected)
              </h3>
              <div className="max-h-72 overflow-y-auto border border-[#292929] bg-[#080808] p-3 space-y-2">
                {selectedPhotoIds.length === 0 ? (
                  <p className="text-xs text-[#686868]">
                    Select photographs on the left to order them.
                  </p>
                ) : (
                  selectedPhotoIds.map((pid, idx) => {
                    const p = allPhotographs.find((item) => item.id === pid);
                    if (!p) return null;
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2 border border-[#292929] bg-[#121212] p-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[11px] text-[#686868]">
                            {idx + 1}.
                          </span>
                          <span className="truncate text-xs text-white">
                            {p.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => movePhoto(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-[#A0A0A0] hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePhoto(idx, 1)}
                            disabled={idx === selectedPhotoIds.length - 1}
                            className="p-1 text-[#A0A0A0] hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="border border-white bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#080808] hover:bg-transparent hover:text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editing
                ? "Update Collection"
                : "Create Collection"}
            </button>
          </div>
        </form>
      )}

      {/* Collections Grid */}
      {collections.length === 0 ? (
        <div className="border border-[#292929] bg-[#121212] p-12 text-center text-sm text-[#686868]">
          No collections created yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {collections.map((col) => (
            <div
              key={col.id}
              className="flex flex-col border border-[#292929] bg-[#121212]"
            >
              <div className="relative aspect-[16/9] bg-[#181818]">
                {col.cover_image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={col.cover_image}
                    alt={col.title}
                    className="h-full w-full object-cover"
                  />
                )}
                <span
                  className={`absolute left-3 top-3 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] ${
                    col.status === "published"
                      ? "bg-white text-[#080808]"
                      : "bg-[#080808]/85 text-[#A0A0A0] border border-[#292929]"
                  }`}
                >
                  {col.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#686868]">
                    {col.photograph_count ?? 0} Photographs
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-white">
                    {col.title}
                  </h3>
                  {col.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#A0A0A0]">
                      {col.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#292929] pt-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(col)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A0A0A0] hover:text-white"
                  >
                    {col.status === "published" ? (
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

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(col)}
                      className="p-1.5 text-[#A0A0A0] hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(col)}
                      className="p-1.5 text-[#A0A0A0] hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
