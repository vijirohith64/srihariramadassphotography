import type { TiptapNode } from "@/types/database";
import { getVideoEmbedUrl } from "@/lib/utils";

function renderMarks(node: TiptapNode, key: string) {
  let content: React.ReactNode = node.text ?? "";
  if (!node.marks) return content;

  for (const mark of node.marks) {
    if (mark.type === "bold") {
      content = <strong key={`${key}-b`} className="font-semibold text-white">{content}</strong>;
    } else if (mark.type === "italic") {
      content = <em key={`${key}-i`} className="italic">{content}</em>;
    } else if (mark.type === "link" && typeof mark.attrs?.href === "string") {
      const href = mark.attrs.href;
      const safeHref =
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("/")
          ? href
          : "#";
      content = (
        <a
          key={`${key}-a`}
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-white underline underline-offset-4 hover:text-[#A0A0A0]"
        >
          {content}
        </a>
      );
    }
  }

  return content;
}

function renderNode(node: TiptapNode, index: number): React.ReactNode {
  const key = `${node.type}-${index}`;
  const children = node.content?.map((child, idx) => renderNode(child, idx));

  switch (node.type) {
    case "doc":
      return <div className="editorial-prose">{children}</div>;

    case "paragraph":
      return <p key={key}>{children && children.length > 0 ? children : <br />}</p>;

    case "text":
      return <span key={key}>{renderMarks(node, key)}</span>;

    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      if (level === 1) return <h1 key={key}>{children}</h1>;
      if (level === 3) return <h3 key={key}>{children}</h3>;
      return <h2 key={key}>{children}</h2>;
    }

    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;

    case "bulletList":
      return <ul key={key}>{children}</ul>;

    case "orderedList":
      return <ol key={key}>{children}</ol>;

    case "listItem":
      return <li key={key}>{children}</li>;

    case "hardBreak":
      return <br key={key} />;

    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      const title = typeof node.attrs?.title === "string" ? node.attrs.title : "";
      const caption = title || alt;
      if (!src) return null;
      return (
        <figure key={key} className="my-10">
          <div className="overflow-hidden border border-[#292929] bg-[#121212]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="w-full object-cover" loading="lazy" />
          </div>
          {caption && (
            <figcaption className="mt-3 text-center text-xs tracking-wide text-[#686868]">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case "youtube": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      const embedUrl = getVideoEmbedUrl(src, "youtube");
      if (!embedUrl) return null;
      return (
        <div
          key={key}
          className="my-10 aspect-video w-full overflow-hidden border border-[#292929] bg-[#121212]"
        >
          <iframe
            src={embedUrl}
            title="Embedded video"
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    case "gallery": {
      const images = Array.isArray(node.attrs?.images)
        ? (node.attrs.images as Array<{ src: string; caption?: string }>)
        : [];
      if (images.length === 0) return null;
      return (
        <div key={key} className="my-10 grid gap-4 sm:grid-cols-2">
          {images.map((img, i) => (
            <figure key={i} className="border border-[#292929] bg-[#121212]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.src}
                alt={img.caption || `Gallery image ${i + 1}`}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              {img.caption && (
                <figcaption className="px-3 py-2 text-xs text-[#686868]">
                  {img.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      );
    }

    default:
      return children ? <div key={key}>{children}</div> : null;
  }
}

export function TiptapRenderer({ content }: { content: TiptapNode | null | undefined }) {
  if (!content) return null;
  return <>{renderNode(content, 0)}</>;
}
