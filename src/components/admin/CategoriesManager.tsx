"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types/database";

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setError(null);
  }

  function startEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);

    const finalSlug = slug.trim() ? slugify(slug) : slugify(name);
    const supabase = createClient();

    try {
      if (editing) {
        const { data, error: err } = await supabase
          .from("categories")
          .update({
            name: name.trim(),
            slug: finalSlug,
            description: description.trim() || null,
          })
          .eq("id", editing.id)
          .select()
          .single();

        if (err) throw err;
        setCategories((prev) =>
          prev.map((c) => (c.id === editing.id ? (data as Category) : c))
        );
        startCreate();
      } else {
        const { data, error: err } = await supabase
          .from("categories")
          .insert({
            name: name.trim(),
            slug: finalSlug,
            description: description.trim() || null,
          })
          .select()
          .single();

        if (err) throw err;
        setCategories((prev) => [...prev, data as Category]);
        startCreate();
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save category.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category? Photographs in it will become uncategorized.")) {
      return;
    }
    const supabase = createClient();
    const { error: err } = await supabase.from("categories").delete().eq("id", id);
    if (err) {
      setError(err.message);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (editing?.id === id) startCreate();
    router.refresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="border border-[#292929] bg-[#121212] p-6 space-y-5 lg:col-span-5 h-fit"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.2em] text-white">
            {editing ? "Edit Category" : "New Category"}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={startCreate}
              className="text-xs text-[#A0A0A0] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {error && (
          <div className="border border-red-900/60 bg-red-950/30 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-[0.16em] text-[#A0A0A0]">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editing) setSlug(slugify(e.target.value));
            }}
            placeholder="e.g. Wildlife"
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-[0.16em] text-[#A0A0A0]">
            Slug
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="wildlife"
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 font-mono text-xs text-white focus:border-white focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-[0.16em] text-[#A0A0A0]">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description of this category"
            className="w-full border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 border border-white bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#080808] hover:bg-transparent hover:text-white transition-colors disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : editing ? "Update Category" : "Add Category"}</span>
        </button>
      </form>

      <div className="border border-[#292929] bg-[#121212] p-6 lg:col-span-7">
        <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-white">
          All Categories ({categories.length})
        </h2>

        {categories.length === 0 ? (
          <p className="text-sm text-[#686868]">No categories created yet.</p>
        ) : (
          <div className="divide-y divide-[#292929]">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-start justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-xl text-white">
                      {cat.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#686868]">
                      /{cat.slug}
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-[#A0A0A0]">{cat.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="p-2 text-[#A0A0A0] hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-2 text-[#A0A0A0] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
