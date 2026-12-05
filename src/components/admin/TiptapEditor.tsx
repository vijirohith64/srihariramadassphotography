"use client";

import { useRef } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Youtube from "@tiptap/extension-youtube";
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Images,
  Italic,
  List,
  ListOrdered,
  Quote,
  Video as VideoIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { optimizeImageForUpload, validateImageFile } from "@/lib/image-optimizer";
import type { TiptapNode } from "@/types/database";

const GalleryNode = Node.create({
  name: "gallery",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      images: {
        default: [],
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="gallery"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "gallery" })];
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("div");
      dom.className =
        "my-4 grid grid-cols-2 gap-2 border border-[#292929] bg-[#121212] p-3";
      const images = (node.attrs.images as Array<{ src: string; caption?: string }>) || [];
      images.forEach((img) => {
        const imgEl = document.createElement("img");
        imgEl.src = img.src;
        imgEl.alt = img.caption || "";
        imgEl.className = "aspect-[4/3] w-full object-cover";
        dom.appendChild(imgEl);
      });
      return { dom };
    };
  },
});

export function TiptapEditor({
  content,
  onChange,
}: {
  content: TiptapNode;
  onChange: (json: TiptapNode) => void;
}) {
  const singleImageRef = useRef<HTMLInputElement | null>(null);
  const galleryImagesRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      ImageExtension.configure({
        HTMLAttributes: {
          class: "my-6 w-full border border-[#292929]",
        },
      }),
      Placeholder.configure({
        placeholder: "Begin writing your visual story...",
      }),
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      GalleryNode,
    ],
    content,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getJSON() as TiptapNode);
    },
    editorProps: {
      attributes: {
        class:
          "editorial-prose min-h-[380px] bg-[#080808] p-6 focus:outline-none text-white",
      },
    },
  });

  if (!editor) return null;

  async function uploadToStorage(file: File): Promise<string | null> {
    const err = validateImageFile(file);
    if (err) {
      alert(err);
      return null;
    }
    const supabase = createClient();
    const optimized = await optimizeImageForUpload(file);
    const path = `article-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${optimized.displayExtension}`;

    const { error } = await supabase.storage
      .from("photographs")
      .upload(path, optimized.displayBlob, {
        contentType: optimized.displayMimeType,
      });

    if (error) {
      alert(error.message);
      return null;
    }

    const { data } = supabase.storage.from("photographs").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSingleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    const url = await uploadToStorage(file);
    if (url) {
      const caption = window.prompt("Optional image caption:") || "";
      editor
        .chain()
        .focus()
        .setImage({ src: url, alt: caption, title: caption })
        .run();
    }
    e.target.value = "";
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !editor) return;
    const uploaded: Array<{ src: string; caption?: string }> = [];
    for (const file of files) {
      const url = await uploadToStorage(file);
      if (url) uploaded.push({ src: url });
    }
    if (uploaded.length > 0) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "gallery",
          attrs: { images: uploaded },
        })
        .run();
    }
    e.target.value = "";
  }

  function handleEmbedYoutube() {
    if (!editor) return;
    const url = window.prompt("Enter YouTube URL:");
    if (url) {
      editor.commands.setYoutubeVideo({ src: url });
    }
  }

  const btnClass = (active: boolean) =>
    `p-2 transition-colors ${
      active ? "bg-white text-[#080808]" : "text-[#A0A0A0] hover:text-white"
    }`;

  return (
    <div className="border border-[#292929] bg-[#121212]">
      <input
        ref={singleImageRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleSingleImage}
        className="hidden"
      />
      <input
        ref={galleryImagesRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleGalleryUpload}
        className="hidden"
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#292929] p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={btnClass(editor.isActive("heading", { level: 1 }))}
          title="Heading 1"
        >
          <Heading1 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor.isActive("heading", { level: 2 }))}
          title="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor.isActive("heading", { level: 3 }))}
          title="Heading 3"
        >
          <Heading3 className="h-4 w-4" />
        </button>
        <div className="mx-1 h-5 w-px bg-[#292929]" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive("bold"))}
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive("italic"))}
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive("blockquote"))}
          title="Blockquote"
        >
          <Quote className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive("bulletList"))}
          title="Bullet List"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive("orderedList"))}
          title="Ordered List"
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <div className="mx-1 h-5 w-px bg-[#292929]" />
        <button
          type="button"
          onClick={() => singleImageRef.current?.click()}
          className={btnClass(false)}
          title="Insert Photograph"
        >
          <ImageIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => galleryImagesRef.current?.click()}
          className={btnClass(false)}
          title="Insert Image Gallery"
        >
          <Images className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleEmbedYoutube}
          className={btnClass(false)}
          title="Embed YouTube Video"
        >
          <VideoIcon className="h-4 w-4" />
        </button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
