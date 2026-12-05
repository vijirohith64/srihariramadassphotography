export type ContentStatus = "draft" | "published";
export type VideoProvider = "upload" | "youtube" | "vimeo";

export interface Profile {
  id: string;
  email: string;
  role: "admin";
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface Photograph {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  caption: string | null;
  image_url: string;
  thumbnail_url: string | null;
  before_image_url: string | null;
  storage_path: string;
  thumbnail_storage_path: string | null;
  category_id: string | null;
  category?: Category | null;
  location: string | null;
  capture_date: string | null;
  camera: string | null;
  lens: string | null;
  aperture: string | null;
  shutter_speed: string | null;
  iso: string | null;
  story: string | null;
  is_featured: boolean;
  is_photo_of_week: boolean;
  is_monochrome: boolean;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface Video {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  storage_path: string | null;
  thumbnail_storage_path: string | null;
  video_provider: VideoProvider;
  category_id: string | null;
  category?: Category | null;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  text?: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image: string | null;
  cover_storage_path: string | null;
  category_id: string | null;
  category?: Category | null;
  content: TiptapNode;
  seo_title: string | null;
  seo_description: string | null;
  reading_time: number;
  status: ContentStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  cover_storage_path: string | null;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
  photographs?: Photograph[];
  photograph_count?: number;
}

export interface CollectionPhotograph {
  id: string;
  collection_id: string;
  photograph_id: string;
  display_order: number;
  photograph?: Photograph;
}

export interface EquipmentGroup {
  category: string;
  items: string[];
}

export interface SiteConfig {
  photographer_name: string;
  site_title: string;
  tagline: string;
  homepage_intro: string;
  hero_image_url: string;
  profile_image_url: string;
  logo_text: string;
  biography: string;
  philosophy: string;
  journey: string;
  equipment: EquipmentGroup[];
  contact_email: string;
  instagram_url: string;
  youtube_url: string;
  footer_text: string;
  current_work_title?: string;
  current_work_subtitle?: string;
  current_work_location?: string;
  current_work_status?: string;
  current_work_image_url?: string;
  current_work_description?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}
