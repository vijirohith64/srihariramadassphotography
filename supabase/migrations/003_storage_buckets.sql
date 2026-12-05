-- ============================================================================
-- MONOCHROME: Storage Buckets & Policies
-- ============================================================================

-- Create the 3 required buckets: photographs, videos, thumbnails
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'photographs',
    'photographs',
    TRUE,
    15728640, -- 15 MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'videos',
    'videos',
    TRUE,
    52428800, -- 50 MB (Supabase Free Tier limit)
    ARRAY['video/mp4', 'video/webm']
  ),
  (
    'thumbnails',
    'thumbnails',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for media in these buckets
CREATE POLICY "Public read access for media buckets"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('photographs', 'videos', 'thumbnails'));

-- Admin-only upload access
CREATE POLICY "Admin upload access for media buckets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('photographs', 'videos', 'thumbnails')
    AND public.is_admin()
  );

-- Admin-only update access
CREATE POLICY "Admin update access for media buckets"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('photographs', 'videos', 'thumbnails')
    AND public.is_admin()
  );

-- Admin-only delete access
CREATE POLICY "Admin delete access for media buckets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('photographs', 'videos', 'thumbnails')
    AND public.is_admin()
  );
