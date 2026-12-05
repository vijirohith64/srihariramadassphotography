import type { Article, Collection, Photograph, SiteConfig } from "@/types/database";

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  photographer_name: "Sri Hari Ramadass",
  site_title: "Sri Hari Ramadass",
  tagline: "Wildlife Conservationist by Purpose • Photographer by Passion",
  homepage_intro:
    "A visual journal of my journey through the natural world. I am Sri Hari Ramadass, a Wildlife Conservationist by purpose, photographer by passion, and a student of the wild by choice.",
  hero_image_url: "",
  profile_image_url: "",
  logo_text: "VISUAL JOURNAL",
  biography:
    "I am Sri Hari Ramadass, a Wildlife Conservationist by purpose, photographer by passion, and a student of the wild by choice.\n\nSometimes I connect with a scene on a purely emotional level, and in those moments the experience goes beyond the camera and the lens. The image is only the echo of what I feel.\n\nThis space is a reflection of my journey through the wild, preserving the moments, experiences, and lessons gathered along the way.",
  philosophy:
    "To me, photography is not the act of pointing a lens at a subject. It is an art that begins with feeling, passes through thought, and ends only when the shutter falls.",
  journey: "",
  equipment: [],
  contact_email: "srihari.r.research@gmail.com",
  instagram_url:
    "https://www.instagram.com/srihari_wildlifer?utm_source=ig_web_button_share_sheet&fqnt=ZDNlZDc0MzIxNw==",
  youtube_url: "",
  footer_text:
    "© 2026 Sri Hari. All photographs and essays are protected by copyright.",
  current_work_title: "Monsoon & Mist",
  current_work_subtitle: "An ongoing field study documenting wildlife and silence along the Western Ghats.",
  current_work_location: "Western Ghats, India",
  current_work_status: "In the Field",
  current_work_image_url: "",
  current_work_description:
    "Currently spending extended mornings in the high-altitude shola forests, focusing on slow-shutter studies, atmospheric fog, and quiet avian behavior before dawn.",
};

export const SHOWCASE_PHOTOGRAPHS: Photograph[] = [];
export const SHOWCASE_COLLECTION_NAMES: string[] = [];
export const SHOWCASE_ARTICLE_TITLES: string[] = [];
export const DEFAULT_COLLECTIONS: Collection[] = [];
export const DEFAULT_ARTICLES: Article[] = [];
