"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, ExternalLink, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { optimizeImageForUpload, validateImageFile } from "@/lib/image-optimizer";
import type { SiteConfig } from "@/types/database";

export function CurrentWorkManager({
  initialConfig,
}: {
  initialConfig: SiteConfig;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialConfig.current_work_title || "");
  const [subtitle, setSubtitle] = useState(
    initialConfig.current_work_subtitle || ""
  );
  const [location, setLocation] = useState(
    initialConfig.current_work_location || ""
  );
  const [status, setStatus] = useState(
    initialConfig.current_work_status || "In the Field"
  );
  const [imageUrl, setImageUrl] = useState(
    initialConfig.current_work_image_url || ""
  );
  const [description, setDescription] = useState(
    initialConfig.current_work_description || ""
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(file: File) {
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const optimized = await optimizeImageForUpload(file);
      const path = `current-work-${Date.now()}.${optimized.displayExtension}`;

      const { error: upErr } = await supabase.storage
        .from("photographs")
        .upload(path, optimized.displayBlob, {
          contentType: optimized.displayMimeType,
        });

      if (upErr) throw upErr;

      const { data } = supabase.storage.from("photographs").getPublicUrl(path);
      setImageUrl(data.publicUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    const supabase = createClient();
    try {
      const updatedConfig: SiteConfig = {
        ...initialConfig,
        current_work_title: title.trim(),
        current_work_subtitle: subtitle.trim(),
        current_work_location: location.trim(),
        current_work_status: status.trim() || "In the Field",
        current_work_image_url: imageUrl.trim(),
        current_work_description: description.trim(),
      };

      const { error: err } = await supabase
        .from("website_settings")
        .upsert(
          {
            setting_key: "site_config",
            setting_value: updatedConfig,
          },
          { onConflict: "setting_key" }
        );

      if (err) throw err;
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update Current Work."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="border border-[#292929] bg-[#121212] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] pb-4">
        <p className="text-xs text-[#A0A0A0]">
          Updates the public <code className="text-white">/current-work</code>{" "}
          page immediately.
        </p>
        <Link
          href="/current-work"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#A0A0A0] hover:text-white"
        >
          <span>Preview Page</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && (
        <div className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 border border-green-900/60 bg-green-950/30 px-4 py-3 text-xs text-green-200">
          <Check className="h-4 w-4" />
          <span>Current Work updated and live!</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Project Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Monsoon & Mist"
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Western Ghats, India"
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Status
          </label>
          <input
            type="text"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            placeholder="In the Field"
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
          Subtitle
        </label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Short summary of what you are currently working on"
          className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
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
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImageUpload(f);
            }}
            className="text-xs text-[#A0A0A0]"
          />
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Or paste image URL"
            className="flex-1 border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
          />
          {imageUrl && (
            <button
              type="button"
              onClick={() => setImageUrl("")}
              className="inline-flex items-center gap-1 border border-[#292929] px-3 py-2 text-xs text-[#A0A0A0] hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
        {uploading && (
          <p className="text-xs text-[#A0A0A0]">Optimizing &amp; uploading...</p>
        )}
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt="Current Work preview"
            className="mt-2 h-48 w-full border border-[#292929] object-cover"
          />
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
          Field Notes &amp; Progress
        </label>
        <textarea
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Express what you are currently photographing, exploring, or editing..."
          className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
        />
      </div>

      <div className="flex justify-end border-t border-[#292929] pt-5">
        <button
          type="submit"
          disabled={saving || uploading}
          className="border border-white bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-white transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Current Work"}
        </button>
      </div>
    </form>
  );
}
