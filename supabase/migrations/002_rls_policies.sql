-- ============================================================================
-- MONOCHROME: Row Level Security (RLS) Policies
-- ============================================================================

-- Helper function to check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photographs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_photographs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Admins can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id AND public.is_admin());

-- CATEGORIES (Public read, Admin write)
CREATE POLICY "Public can read categories"
  ON public.categories FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can insert categories"
  ON public.categories FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories"
  ON public.categories FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete categories"
  ON public.categories FOR DELETE
  USING (public.is_admin());

-- PHOTOGRAPHS (Public reads published, Admin full access)
CREATE POLICY "Public can read published photographs"
  ON public.photographs FOR SELECT
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "Admins can insert photographs"
  ON public.photographs FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update photographs"
  ON public.photographs FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete photographs"
  ON public.photographs FOR DELETE
  USING (public.is_admin());

-- VIDEOS (Public reads published, Admin full access)
CREATE POLICY "Public can read published videos"
  ON public.videos FOR SELECT
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "Admins can insert videos"
  ON public.videos FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update videos"
  ON public.videos FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete videos"
  ON public.videos FOR DELETE
  USING (public.is_admin());

-- ARTICLES (Public reads published, Admin full access)
CREATE POLICY "Public can read published articles"
  ON public.articles FOR SELECT
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "Admins can insert articles"
  ON public.articles FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update articles"
  ON public.articles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete articles"
  ON public.articles FOR DELETE
  USING (public.is_admin());

-- COLLECTIONS (Public reads published, Admin full access)
CREATE POLICY "Public can read published collections"
  ON public.collections FOR SELECT
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "Admins can insert collections"
  ON public.collections FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update collections"
  ON public.collections FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete collections"
  ON public.collections FOR DELETE
  USING (public.is_admin());

-- COLLECTION_PHOTOGRAPHS (Public reads items in published collections, Admin full access)
CREATE POLICY "Public can read published collection photographs"
  ON public.collection_photographs FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.collections c
      JOIN public.photographs p ON p.id = collection_photographs.photograph_id
      WHERE c.id = collection_photographs.collection_id
        AND c.status = 'published'
        AND p.status = 'published'
    )
  );

CREATE POLICY "Admins can insert collection photographs"
  ON public.collection_photographs FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update collection photographs"
  ON public.collection_photographs FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete collection photographs"
  ON public.collection_photographs FOR DELETE
  USING (public.is_admin());

-- WEBSITE_SETTINGS (Public read, Admin write)
CREATE POLICY "Public can read website settings"
  ON public.website_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can insert website settings"
  ON public.website_settings FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update website settings"
  ON public.website_settings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete website settings"
  ON public.website_settings FOR DELETE
  USING (public.is_admin());

-- CONTACT_MESSAGES (Public can submit, Admin can read/update/delete)
CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Admins can read contact messages"
  ON public.contact_messages FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  USING (public.is_admin());
