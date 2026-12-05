-- ============================================================================
-- MONOCHROME: Default Categories & Website Settings Seed Data
-- ============================================================================

INSERT INTO public.categories (name, slug, description) VALUES
  ('Wildlife', 'wildlife', 'Untamed encounters with wild animals in their natural habitats.'),
  ('Birds', 'birds', 'Avian studies capturing flight, plumage, and quiet perches.'),
  ('Nature', 'nature', 'Intimate details of forests, flora, and the living earth.'),
  ('Landscape', 'landscape', 'Expansive horizons, dramatic light, and geological stillness.'),
  ('Street Photography', 'street-photography', 'Fleeting human moments and geometry in urban spaces.'),
  ('Portraits', 'portraits', 'Character studies shaped by shadow, expression, and light.'),
  ('Monochrome', 'monochrome', 'Pure tonal studies stripped of color to reveal form and emotion.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.website_settings (setting_key, setting_value) VALUES
  (
    'site_config',
    '{
      "photographer_name": "Sri Hari Ramadass",
      "site_title": "Sri Hari Ramadass",
      "tagline": "Wildlife Conservationist by Purpose • Photographer by Passion",
      "homepage_intro": "A visual journal of my journey through the natural world. I am Sri Hari Ramadass, a Wildlife Conservationist by purpose, photographer by passion, and a student of the wild by choice.",
      "hero_image_url": "",
      "profile_image_url": "",
      "logo_text": "VISUAL JOURNAL",
      "biography": "I am Sri Hari Ramadass, a Wildlife Conservationist by purpose, photographer by passion, and a student of the wild by choice.\n\nSometimes I connect with a scene on a purely emotional level, and in those moments the experience goes beyond the camera and the lens. The image is only the echo of what I feel.\n\nThis space is a reflection of my journey through the wild, preserving the moments, experiences, and lessons gathered along the way.",
      "philosophy": "To me, photography is not the act of pointing a lens at a subject. It is an art that begins with feeling, passes through thought, and ends only when the shutter falls.",
      "journey": "2014 — Began documentary work in the Scottish Highlands\n2017 — First solo exhibition, Silence in Silver, London\n2020 — Published visual monograph, Edge of the Timberline\n2023 — Wildlife Photographer of the Year Finalist\n2025 — Launched MONOCHROME Journal & Darkroom Archive",
      "equipment": [
        {"category": "Cameras", "items": ["Leica M11 Monochrom", "Sony Alpha 1", "Hasselblad X2D 100C"]},
        {"category": "Lenses", "items": ["Sony FE 400mm f/2.8 GM OSS", "Leica Summilux-M 50mm f/1.4 ASPH", "Hasselblad XCD 90mm f/2.5V"]},
        {"category": "Field Gear", "items": ["Gitzo Systematic Carbon Tripod", "Shimoda Action X50", "Lee Filters Neutral Density System"]}
      ],
      "contact_email": "srihari.r.research@gmail.com",
      "instagram_url": "https://www.instagram.com/srihari_wildlifer?utm_source=ig_web_button_share_sheet&fqnt=ZDNlZDc0MzIxNw==",
      "youtube_url": "",
      "footer_text": "© 2026 Sri Hari. All photographs and essays are protected by copyright.",
      "current_work_title": "Monsoon & Mist",
      "current_work_subtitle": "An ongoing field study documenting wildlife and silence.",
      "current_work_location": "Western Ghats, India",
      "current_work_status": "In the Field",
      "current_work_image_url": "",
      "current_work_description": "Currently spending extended mornings in the forest, focusing on slow-shutter studies and atmospheric light."
    }'::jsonb
  )
ON CONFLICT (setting_key) DO NOTHING;
