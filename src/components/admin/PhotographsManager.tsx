"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Eye,
  EyeOff,
  Pencil,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { optimizeImageForUpload, validateImageFile } from "@/lib/image-optimizer";
import { slugify } from "@/lib/utils";
import type { Category, ContentStatus, Photograph } from "@/types/database";

interface PhotoFormState {
  title: string;
  slug: string;
  description: string;
  caption: string;
  category_id: string;
  location: string;
  capture_date: string;
  camera: string;
  lens: string;
  aperture: string;
  shutter_speed: string;
  iso: string;
  story: string;
  before_image_url: string;
  is_featured: boolean;
  is_photo_of_week: boolean;
  is_monochrome: boolean;
  status: ContentStatus;
}

const EMPTY_FORM: PhotoFormState = {
  title: "",
  slug: "",
  description: "",
  caption: "",
  category_id: "",
  location: "",
  capture_date: "",
  camera: "",
  lens: "",
  aperture: "",
  shutter_speed: "",
  iso: "",
  story: "",
  before_image_url: "",
  is_featured: false,
  is_photo_of_week: false,
  is_monochrome: false,
  status: "draft",
};

export function PhotographsManager({
  initialPhotographs,
  categories,
}: {
  initialPhotographs: Photograph[];
  categories: Category[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photographs, setPhotographs] = useState<Photograph[]>(initialPhotographs);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingPhoto, setEditingPhoto] = useState<Photograph | null>(null);
  const [form, setForm] = useState<PhotoFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function handleFiles(files: FileList | File[]) {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setUploading(true);
    setError(null);
    const supabase = createClient();

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const validationError = validateImageFile(file);
        if (validationError) {
          setError(`${file.name}: ${validationError}`);
          continue;
        }

        setUploadProgress(
          `Optimizing & uploading ${i + 1} of ${fileArray.length}: ${file.name}`
        );

        const optimized = await optimizeImageForUpload(file);
        const baseName = file.name.replace(/\.[^.]+$/, "");
        const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const slug = `${slugify(baseName) || "photograph"}-${uniqueSuffix.slice(-5)}`;
        const displayPath = `${uniqueSuffix}.${optimized.displayExtension}`;
        const thumbPath = `${uniqueSuffix}-thumb.${optimized.thumbnailExtension}`;

        const { error: displayErr } = await supabase.storage
          .from("photographs")
          .upload(displayPath, optimized.displayBlob, {
            contentType: optimized.displayMimeType,
            upsert: false,
          });
        if (displayErr) throw displayErr;

        const { error: thumbErr } = await supabase.storage
          .from("thumbnails")
          .upload(thumbPath, optimized.thumbnailBlob, {
            contentType: optimized.thumbnailMimeType,
            upsert: false,
          });
        if (thumbErr) throw thumbErr;

        const { data: displayUrlData } = supabase.storage
          .from("photographs")
          .getPublicUrl(displayPath);
        const { data: thumbUrlData } = supabase.storage
          .from("thumbnails")
          .getPublicUrl(thumbPath);

        const { data: inserted, error: dbErr } = await supabase
          .from("photographs")
          .insert({
            title: baseName.replace(/[-_]/g, " "),
            slug,
            image_url: displayUrlData.publicUrl,
            thumbnail_url: thumbUrlData.publicUrl,
            storage_path: displayPath,
            thumbnail_storage_path: thumbPath,
            status: "draft",
          })
          .select("*, category:categories(*)")
          .single();

        if (dbErr) throw dbErr;
        setPhotographs((prev) => [inserted as Photograph, ...prev]);
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function openEdit(photo: Photograph) {
    setEditingPhoto(photo);
    setForm({
      title: photo.title,
      slug: photo.slug,
      description: photo.description || "",
      caption: photo.caption || "",
      category_id: photo.category_id || "",
      location: photo.location || "",
      capture_date: photo.capture_date || "",
      camera: photo.camera || "",
      lens: photo.lens || "",
      aperture: photo.aperture || "",
      shutter_speed: photo.shutter_speed || "",
      iso: photo.iso || "",
      story: photo.story || "",
      before_image_url: photo.before_image_url || "",
      is_featured: photo.is_featured,
      is_photo_of_week: photo.is_photo_of_week,
      is_monochrome: photo.is_monochrome,
      status: photo.status,
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPhoto) return;
    setSaving(true);
    setError(null);

    const supabase = createClient();
    try {
      const { data, error: err } = await supabase
        .from("photographs")
        .update({
          title: form.title.trim(),
          slug: slugify(form.slug || form.title),
          description: form.description.trim() || null,
          caption: form.caption.trim() || null,
          category_id: form.category_id || null,
          location: form.location.trim() || null,
          capture_date: form.capture_date || null,
          camera: form.camera.trim() || null,
          lens: form.lens.trim() || null,
          aperture: form.aperture.trim() || null,
          shutter_speed: form.shutter_speed.trim() || null,
          iso: form.iso.trim() || null,
          story: form.story.trim() || null,
          before_image_url: form.before_image_url.trim() || null,
          is_featured: form.is_featured,
          is_photo_of_week: form.is_photo_of_week,
          is_monochrome: form.is_monochrome,
          status: form.status,
        })
        .eq("id", editingPhoto.id)
        .select("*, category:categories(*)")
        .single();

      if (err) throw err;
      setPhotographs((prev) =>
        prev.map((p) => (p.id === editingPhoto.id ? (data as Photograph) : p))
      );
      setEditingPhoto(null);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update photograph.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(photo: Photograph) {
    const nextStatus: ContentStatus =
      photo.status === "published" ? "draft" : "published";
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("photographs")
      .update({ status: nextStatus })
      .eq("id", photo.id)
      .select("*, category:categories(*)")
      .single();

    if (!err && data) {
      setPhotographs((prev) =>
        prev.map((p) => (p.id === photo.id ? (data as Photograph) : p))
      );
      router.refresh();
    }
  }

  async function handleDelete(photo: Photograph) {
    if (!confirm(`Delete "${photo.title}" permanently?`)) return;
    const supabase = createClient();

    if (photo.storage_path) {
      await supabase.storage.from("photographs").remove([photo.storage_path]);
    }
    if (photo.thumbnail_storage_path) {
      await supabase.storage
        .from("thumbnails")
        .remove([photo.thumbnail_storage_path]);
    }

    const { error: err } = await supabase
      .from("photographs")
      .delete()
      .eq("id", photo.id);

    if (err) {
      setError(err.message);
      return;
    }

    setPhotographs((prev) => prev.filter((p) => p.id !== photo.id));
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Drag and Drop Uploader */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed p-10 text-center transition-colors ${
          dragOver
            ? "border-white bg-[#181818]"
            : "border-[#292929] bg-[#121212]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="hidden"
        />
        <Upload className="mx-auto h-8 w-8 text-[#A0A0A0]" />
        <p className="mt-4 font-serif text-2xl text-white">
          {uploading ? "Processing Photographs..." : "Drag & Drop Photographs"}
        </p>
        <p className="mt-1 text-xs text-[#686868]">
          {uploadProgress ||
            "Supports multiple JPG, PNG, WebP, or AVIF files. Automatically compressed & thumbnailed in-browser."}
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-5 border border-white bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#080808] hover:bg-transparent hover:text-white transition-colors disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Select Files"}
        </button>
      </div>

      {/* Photographs Grid */}
      {photographs.length === 0 ? (
        <div className="border border-[#292929] bg-[#121212] p-12 text-center text-sm text-[#686868]">
          No photographs uploaded yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photographs.map((photo) => (
            <div
              key={photo.id}
              className="flex flex-col border border-[#292929] bg-[#121212]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#181818]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.thumbnail_url || photo.image_url}
                  alt={photo.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] ${
                      photo.status === "published"
                        ? "bg-white text-[#080808]"
                        : "bg-[#080808]/85 text-[#A0A0A0] border border-[#292929]"
                    }`}
                  >
                    {photo.status}
                  </span>
                  {photo.is_featured && (
                    <span className="bg-[#080808]/85 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-white border border-[#292929]">
                      Featured
                    </span>
                  )}
                  {photo.is_monochrome && (
                    <span className="bg-[#080808]/85 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#A0A0A0] border border-[#292929]">
                      Darkroom
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                <div>
                  <h3 className="font-serif text-xl text-white">{photo.title}</h3>
                  <p className="mt-0.5 text-xs text-[#686868]">
                    {[photo.category?.name, photo.location]
                      .filter(Boolean)
                      .join(" • ") || "Uncategorized"}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#292929] pt-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(photo)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-[#A0A0A0] hover:text-white"
                  >
                    {photo.status === "published" ? (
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
                      onClick={() => openEdit(photo)}
                      className="p-1.5 text-[#A0A0A0] hover:text-white"
                      aria-label={`Edit ${photo.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo)}
                      className="p-1.5 text-[#A0A0A0] hover:text-red-400"
                      aria-label={`Delete ${photo.title}`}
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

      {/* Edit Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#292929] bg-[#121212] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#292929] pb-4">
              <h2 className="font-serif text-2xl text-white">
                Edit Photograph
              </h2>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="text-[#A0A0A0] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 font-mono text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Category
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm({ ...form, category_id: e.target.value })
                    }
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
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="Scottish Highlands"
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Capture Date
                  </label>
                  <input
                    type="date"
                    value={form.capture_date}
                    onChange={(e) =>
                      setForm({ ...form, capture_date: e.target.value })
                    }
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              {/* EXIF Row */}
              <div className="grid gap-4 sm:grid-cols-5">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Camera
                  </label>
                  <input
                    type="text"
                    value={form.camera}
                    onChange={(e) => setForm({ ...form, camera: e.target.value })}
                    placeholder="Leica M11 Monochrom"
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Lens
                  </label>
                  <input
                    type="text"
                    value={form.lens}
                    onChange={(e) => setForm({ ...form, lens: e.target.value })}
                    placeholder="50mm f/1.4"
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    ISO
                  </label>
                  <input
                    type="text"
                    value={form.iso}
                    onChange={(e) => setForm({ ...form, iso: e.target.value })}
                    placeholder="400"
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Aperture
                  </label>
                  <input
                    type="text"
                    value={form.aperture}
                    onChange={(e) =>
                      setForm({ ...form, aperture: e.target.value })
                    }
                    placeholder="f/2.8"
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Shutter Speed
                  </label>
                  <input
                    type="text"
                    value={form.shutter_speed}
                    onChange={(e) =>
                      setForm({ ...form, shutter_speed: e.target.value })
                    }
                    placeholder="1/1000s"
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as ContentStatus,
                      })
                    }
                    className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                  Image Caption
                </label>
                <input
                  type="text"
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                  Story Behind the Photograph (Behind the Lens)
                </label>
                <textarea
                  rows={4}
                  value={form.story}
                  onChange={(e) => setForm({ ...form, story: e.target.value })}
                  className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                  Before-Edit Image URL (Optional, enables Before/After slider)
                </label>
                <input
                  type="url"
                  value={form.before_image_url}
                  onChange={(e) =>
                    setForm({ ...form, before_image_url: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-6 border-t border-[#292929] pt-4 text-xs uppercase tracking-wider text-[#A0A0A0]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                  />
                  <span>Featured Photograph</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_monochrome}
                    onChange={(e) =>
                      setForm({ ...form, is_monochrome: e.target.checked })
                    }
                  />
                  <span>Monochrome (Show in Darkroom)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-white">
                  <input
                    type="checkbox"
                    checked={form.is_photo_of_week}
                    onChange={(e) =>
                      setForm({ ...form, is_photo_of_week: e.target.checked })
                    }
                  />
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Photo of the Week</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="border border-[#292929] px-5 py-2.5 text-xs uppercase tracking-wider text-[#A0A0A0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 border border-white bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#080808] hover:bg-transparent hover:text-white disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
