"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { optimizeImageForUpload, validateImageFile } from "@/lib/image-optimizer";
import type { SiteConfig } from "@/types/database";

export function SettingsManager({
  initialConfig,
}: {
  initialConfig: SiteConfig;
}) {
  const router = useRouter();
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadSettingImage(
    file: File,
    field: "hero_image_url" | "profile_image_url" | "current_work_image_url"
  ) {
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    const supabase = createClient();
    const optimized = await optimizeImageForUpload(file);
    const path = `site-${field}-${Date.now()}.${optimized.displayExtension}`;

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
    setConfig((prev) => ({ ...prev, [field]: data.publicUrl }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    const supabase = createClient();
    try {
      const { error: err } = await supabase
        .from("website_settings")
        .upsert(
          {
            setting_key: "site_config",
            setting_value: config,
          },
          { onConflict: "setting_key" }
        );
      if (err) throw err;
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="border border-[#292929] bg-[#121212] p-6 sm:p-8 space-y-8"
    >
      {error && (
        <div className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 border border-green-900/60 bg-green-950/30 px-4 py-3 text-xs text-green-200">
          <Check className="h-4 w-4" />
          <span>Website settings updated and live on public pages.</span>
        </div>
      )}

      {/* Identity & Branding */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Photographer Name
          </label>
          <input
            type="text"
            value={config.photographer_name}
            onChange={(e) =>
              setConfig({ ...config, photographer_name: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Website Logo Text
          </label>
          <input
            type="text"
            value={config.logo_text}
            onChange={(e) =>
              setConfig({ ...config, logo_text: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>

      {/* Homepage Hero & Intro */}
      <div className="space-y-5 border-t border-[#292929] pt-6">
        <h2 className="text-xs uppercase tracking-[0.2em] text-white">
          Homepage Hero &amp; Introduction
        </h2>

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
            Homepage Hero Photograph
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadSettingImage(f, "hero_image_url");
              }}
              className="text-xs text-[#A0A0A0]"
            />
            <input
              type="url"
              value={config.hero_image_url}
              onChange={(e) =>
                setConfig({ ...config, hero_image_url: e.target.value })
              }
              placeholder="Or paste image URL"
              className="flex-1 border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
          {config.hero_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.hero_image_url}
              alt="Hero preview"
              className="mt-2 h-44 w-full border border-[#292929] object-cover"
            />
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Homepage Introduction
          </label>
          <textarea
            rows={3}
            value={config.homepage_intro}
            onChange={(e) =>
              setConfig({ ...config, homepage_intro: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>

      {/* Biography & Profile */}
      <div className="space-y-5 border-t border-[#292929] pt-6">
        <h2 className="text-xs uppercase tracking-[0.2em] text-white">
          About &amp; Biography
        </h2>

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
            Profile Image
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadSettingImage(f, "profile_image_url");
              }}
              className="text-xs text-[#A0A0A0]"
            />
            <input
              type="url"
              value={config.profile_image_url}
              onChange={(e) =>
                setConfig({ ...config, profile_image_url: e.target.value })
              }
              className="flex-1 border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Biography
          </label>
          <textarea
            rows={4}
            value={config.biography}
            onChange={(e) =>
              setConfig({ ...config, biography: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Photography Philosophy
          </label>
          <textarea
            rows={3}
            value={config.philosophy}
            onChange={(e) =>
              setConfig({ ...config, philosophy: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Photography Journey (one milestone per line, e.g. 2020 — Milestone)
          </label>
          <textarea
            rows={4}
            value={config.journey}
            onChange={(e) => setConfig({ ...config, journey: e.target.value })}
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 font-mono text-xs text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>

      {/* Contact & Footer */}
      <div className="space-y-5 border-t border-[#292929] pt-6">
        <h2 className="text-xs uppercase tracking-[0.2em] text-white">
          Contact, Social &amp; Footer
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Contact Email (Gmail)
            </label>
            <input
              type="email"
              value={config.contact_email}
              onChange={(e) =>
                setConfig({ ...config, contact_email: e.target.value })
              }
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Instagram URL
            </label>
            <input
              type="url"
              value={config.instagram_url}
              onChange={(e) =>
                setConfig({ ...config, instagram_url: e.target.value })
              }
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Footer Information
          </label>
          <input
            type="text"
            value={config.footer_text}
            onChange={(e) =>
              setConfig({ ...config, footer_text: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>

      {/* Current Work */}
      <div className="space-y-5 border-t border-[#292929] pt-6">
        <h2 className="text-xs uppercase tracking-[0.2em] text-white">
          Current Work (/current-work)
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Project Title
            </label>
            <input
              type="text"
              value={config.current_work_title || ""}
              onChange={(e) =>
                setConfig({ ...config, current_work_title: e.target.value })
              }
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Location
            </label>
            <input
              type="text"
              value={config.current_work_location || ""}
              onChange={(e) =>
                setConfig({ ...config, current_work_location: e.target.value })
              }
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
              Status
            </label>
            <input
              type="text"
              value={config.current_work_status || ""}
              onChange={(e) =>
                setConfig({ ...config, current_work_status: e.target.value })
              }
              placeholder="In the Field / Editing"
              className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Subtitle
          </label>
          <input
            type="text"
            value={config.current_work_subtitle || ""}
            onChange={(e) =>
              setConfig({ ...config, current_work_subtitle: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
            Current Work Cover Photograph
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadSettingImage(f, "current_work_image_url");
              }}
              className="text-xs text-[#A0A0A0]"
            />
            <input
              type="url"
              value={config.current_work_image_url || ""}
              onChange={(e) =>
                setConfig({ ...config, current_work_image_url: e.target.value })
              }
              placeholder="Or paste image URL"
              className="flex-1 border border-[#292929] bg-[#080808] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-[#A0A0A0]">
            Field Notes &amp; Progress
          </label>
          <textarea
            rows={4}
            value={config.current_work_description || ""}
            onChange={(e) =>
              setConfig({ ...config, current_work_description: e.target.value })
            }
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-[#292929] pt-6">
        <button
          type="submit"
          disabled={saving}
          className="border border-white bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-white transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Website Settings"}
        </button>
      </div>
    </form>
  );
}
