export interface OptimizedImagePair {
  displayBlob: Blob;
  displayExtension: string;
  displayMimeType: string;
  thumbnailBlob: Blob;
  thumbnailExtension: string;
  thumbnailMimeType: string;
  width: number;
  height: number;
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);

export function validateImageFile(file: File, maxMb = 15): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return "Unsupported image format. Please upload JPG, PNG, WebP, or AVIF.";
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `Image exceeds ${maxMb}MB limit.`;
  }
  return null;
}

export function validateVideoFile(file: File, maxMb = 50): string | null {
  if (!ALLOWED_VIDEO_TYPES.has(file.type.toLowerCase())) {
    return "Unsupported video format. Please upload MP4 or WebM.";
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `Video exceeds ${maxMb}MB Supabase Free Tier limit.`;
  }
  return null;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to decode image."));
    };
    img.src = objectUrl;
  });
}

function renderResizedBlob(
  img: HTMLImageElement,
  maxDimension: number,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas 2D context unavailable."));
      return;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          canvas.toBlob(
            (fallbackBlob) => {
              if (fallbackBlob) resolve(fallbackBlob);
              else reject(new Error("Failed to encode image."));
            },
            "image/jpeg",
            quality
          );
        }
      },
      mimeType,
      quality
    );
  });
}

/**
 * Compresses an uploaded image in-browser into an optimized WebP display image
 * and a lightweight WebP thumbnail to conserve Supabase Free Plan storage & egress.
 */
export async function optimizeImageForUpload(file: File): Promise<OptimizedImagePair> {
  const img = await loadImage(file);
  const targetMime = "image/webp";
  const displayBlob = await renderResizedBlob(img, 2400, targetMime, 0.86);
  const thumbnailBlob = await renderResizedBlob(img, 720, targetMime, 0.8);

  return {
    displayBlob,
    displayExtension: displayBlob.type === "image/webp" ? "webp" : "jpg",
    displayMimeType: displayBlob.type || "image/jpeg",
    thumbnailBlob,
    thumbnailExtension: thumbnailBlob.type === "image/webp" ? "webp" : "jpg",
    thumbnailMimeType: thumbnailBlob.type || "image/jpeg",
    width: img.width,
    height: img.height,
  };
}
