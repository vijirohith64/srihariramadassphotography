"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Film, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  optimizeImageForUpload,
  validateImageFile,
  validateVideoFile,
} from "@/lib/image-optimizer";
import { getYoutubeThumbnail, slugify } from "@/lib/utils";
import type { Category, ContentStatus, Video, VideoProvider } from "@/types/database";

export function VideosManager({
  initialVideos,
  categories,
}: {
  initialVideos: Video[];
  categories: Category[];
}) {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>(initialVideos);
  const [editing, setEditing] = useState<Video | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [provider, setProvider] = useState<VideoProvider>("youtube");
  const [videoUrl, setVideoUrl] = useState("");
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbStoragePath, setThumbStoragePath] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<ContentStatus>("draft");

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setDescription("");
    setProvider("youtube");
    setVideoUrl("");
    setStoragePath(null);
    setThumbnailUrl("");
    setThumbStoragePath(null);
    setCategoryId("");
    setStatus("draft");
    setUploadProgress(null);
    setError(null);
  }

  function openEdit(video: Video) {
    setEditing(video);
    setTitle(video.title);
    setSlug(video.slug);
    setDescription(video.description || "");
    setProvider(video.video_provider);
    setVideoUrl(video.video_url);
    setStoragePath(video.storage_path);
    setThumbnailUrl(video.thumbnail_url || "");
    setThumbStoragePath(video.thumbnail_storage_path);
    setCategoryId(video.category_id || "");
    setStatus(video.status);
    setShowForm(true);
    setError(null);
  }

  async function handleVideoFileUpload(file: File) {
    const errMsg = validateVideoFile(file, 50);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError(null);
    setUploadProgress(0);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setError("Authentication session expired. Please sign in again.");
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${supabaseUrl}/storage/v1/object/videos/${path}`);
      xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
      xhr.setRequestHeader("Content-Type", file.type);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error("Network error during video upload."));
      xhr.send(file);
    }).catch((err: Error) => {
      setError(err.message);
      setUploadProgress(null);
    });

    const { data: pub } = supabase.storage.from("videos").getPublicUrl(path);
    setVideoUrl(pub.publicUrl);
    setStoragePath(path);
    setProvider("upload");
    setUploadProgress(null);
  }

  async function handleThumbnailUpload(file: File) {
    const errMsg = validateImageFile(file);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError(null);
    const supabase = createClient();
    const optimized = await optimizeImageForUpload(file);
    const path = `video-thumb-${Date.now()}.${optimized.thumbnailExtension}`;

    const { error: upErr } = await supabase.storage
      .from("thumbnails")
      .upload(path, optimized.thumbnailBlob, {
        contentType: optimized.thumbnailMimeType,
      });

    if (upErr) {
      setError(upErr.message);
      return;
    }

    const { data: pub } = supabase.storage.from("thumbnails").getPublicUrl(path);
    setThumbnailUrl(pub.publicUrl);
    setThumbStoragePath(path);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !videoUrl.trim()) {
      setError("Title and video source are required.");
      return;
    }

    setSaving(true);
    setError(null);

    const supabase = createClient();
    const finalSlug = slug.trim()
      ? slugify(slug)
      : `${slugify(title)}-${Date.now().toString().slice(-4)}`;

    const autoThumb =
      !thumbnailUrl && provider === "youtube"
        ? getYoutubeThumbnail(videoUrl)
        : null;

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      description: description.trim() || null,
      video_provider: provider,
      video_url: videoUrl.trim(),
      storage_path: provider === "upload" ? storagePath : null,
      thumbnail_url: thumbnailUrl.trim() || autoThumb || null,
      thumbnail_storage_path: thumbStoragePath,
      category_id: categoryId || null,
      status,
    };

    try {
      if (editing) {
        const { data, error: err } = await supabase
          .from("videos")
          .update(payload)
          .eq("id", editing.id)
          .select("*, category:categories(*)")
          .single();
        if (err) throw err;
        setVideos((prev) =>
          prev.map((v) => (v.id === editing.id ? (data as Video) : v))
        );
      } else {
        const { data, error: err } = await supabase
          .from("videos")
          .insert(payload)
          .select("*, category:categories(*)")
          .single();
        if (err) throw err;
        setVideos((prev) => [data as Video, ...prev]);
      }
      resetForm();
      setShowForm(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save video.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(video: Video) {
    const nextStatus: ContentStatus =
      video.status === "published" ? "draft" : "published";
    const supabase = createClient();
    const { data } = await supabase
      .from("videos")
      .update({ status: nextStatus })
      .eq("id", video.id)
      .select("*, category:categories(*)")
      .single();

    if (data) {
      setVideos((prev) =>
        prev.map((v) => (v.id === video.id ? (data as Video) : v))
      );
      router.refresh();
    }
  }

  async function handleDelete(video: Video) {
    if (!confirm(`Delete video "${video.title}"?`)) return;
    const supabase = createClient();

    if (video.storage_path) {
      await supabase.storage.from("videos").remove([video.storage_path]);
    }
    if (video.thumbnail_storage_path) {
      await supabase.storage
        .from("thumbnails")
        .remove([video.thumbnail_storage_path]);
    }

    await supabase.from("videos").delete().eq("id", video.id);
    setVideos((prev) => prev.filter((v) => v.id !== video.id));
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
          <span>{showForm ? "Close Form" : "Add Film / Video"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-[#292929] bg-[#121212] p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h2 className="text-xs uppercase tracking-[0.2em] text-white">
              {editing ? "Edit Film" : "New Film"}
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

          <div className="grid gap-4 sm:grid-cols-2">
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
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                Source Provider *
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as VideoProvider)}
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              >
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
                <option value="upload">Upload MP4 / WebM</option>
              </select>
            </div>
          </div>

          {provider === "upload" ? (
            <div className="space-y-2 border border-[#292929] bg-[#080808] p-4">
              <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#A0A0A0]">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Video File (MP4 / WebM, max 50MB)</span>
              </label>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleVideoFileUpload(file);
                }}
                className="text-xs text-[#A0A0A0]"
              />
              {uploadProgress !== null && (
                <div className="space-y-1 pt-2">
                  <div className="h-1.5 w-full bg-[#292929]">
                    <div
                      className="h-full bg-white transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="font-mono text-[11px] text-[#A0A0A0]">
                    Uploading: {uploadProgress}%
                  </p>
                </div>
              )}
              {videoUrl && (
                <p className="truncate font-mono text-[11px] text-green-400">
                  Uploaded: {videoUrl}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
                {provider === "youtube" ? "YouTube URL *" : "Vimeo URL *"}
              </label>
              <input
                type="url"
                required
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder={
                  provider === "youtube"
                    ? "https://www.youtube.com/watch?v=..."
                    : "https://vimeo.com/..."
                }
                className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>
          )}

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
                Custom Thumbnail
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleThumbnailUpload(f);
                }}
                className="w-full text-xs text-[#A0A0A0]"
              />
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

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploadProgress !== null}
              className="border border-white bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#080808] hover:bg-transparent hover:text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : editing ? "Update Film" : "Create Film"}
            </button>
          </div>
        </form>
      )}

      {/* Video List */}
      {videos.length === 0 ? (
        <div className="border border-[#292929] bg-[#121212] p-12 text-center text-sm text-[#686868]">
          No films or videos added yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {videos.map((video) => (
            <div
              key={video.id}
              className="flex flex-col border border-[#292929] bg-[#121212]"
            >
              <div className="relative aspect-video bg-[#181818]">
                {video.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#686868]">
                    <Film className="h-8 w-8" />
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] ${
                    video.status === "published"
                      ? "bg-white text-[#080808]"
                      : "bg-[#080808]/85 text-[#A0A0A0] border border-[#292929]"
                  }`}
                >
                  {video.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#686868]">
                    <span>{video.category?.name || "Uncategorized"}</span>
                    <span>{video.video_provider}</span>
                  </div>
                  <h3 className="mt-1 font-serif text-xl text-white">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#A0A0A0]">
                      {video.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#292929] pt-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(video)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A0A0A0] hover:text-white"
                  >
                    {video.status === "published" ? (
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
                      onClick={() => openEdit(video)}
                      className="p-1.5 text-[#A0A0A0] hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(video)}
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
