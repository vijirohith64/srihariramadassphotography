# MONOCHROME — Fine-Art Photography & Visual Storytelling Platform

A minimalist, editorial photography portfolio, wildlife journal, and private studio admin dashboard built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Tiptap**, and **Supabase** (PostgreSQL, Auth, Storage, RLS).

---

## Architecture Overview

- **Public Website (`/`)**:
  - `/` — Full-screen cinematic hero, Photo of the Week, Featured Photographs, Latest Stories, Featured Films, Collections, and About section.
  - `/gallery` & `/gallery/[slug]` — Masonry gallery, category filtering, search, pagination, fullscreen lightbox (keyboard + touch swipe), EXIF metadata, *Behind the Lens* story, Before/After slider, and Random Photograph discovery.
  - `/stories` & `/stories/[slug]` — Editorial magazine listing and distraction-free reading mode with Tiptap rich content.
  - `/films` — Uploaded MP4/WebM videos, YouTube embeds, and Vimeo embeds.
  - `/collections` & `/collections/[slug]` — Curated thematic photography series.
  - `/darkroom` — Dedicated monochrome exhibition with minimal UI and optional Web Audio ambient sound.
  - `/about` & `/contact` — Biography, photography timeline, camera equipment, and contact form.
- **Private Admin Dashboard (`/admin`)**:
  - Protected by Supabase Auth + `profiles` table `role = 'admin'` verification in Next.js Middleware and Server Components.
  - Full CRUD for Photographs (drag-and-drop multi-upload with in-browser WebP compression & thumbnail generation), Videos, Articles (Tiptap rich-text editor), Collections (with photograph ordering), Categories, and Website Settings.

---

## 1. Supabase Setup Guide

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and run the migration files in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_policies.sql`
   3. `supabase/migrations/003_storage_buckets.sql`
   4. `supabase/migrations/004_seed_data.sql`
3. Verify under **Storage** that the three buckets (`photographs`, `videos`, `thumbnails`) were created.

---

## 2. Admin Account Creation Instructions

Public registration is disabled. To create your administrator account:

1. In the Supabase Dashboard, go to **Authentication → Providers → Email** and ensure **Enable Email provider** is ON (and optionally disable "Confirm email" if you want immediate login, or confirm via email).
2. Go to **Authentication → Users → Add user → Create new user**.
   - Enter your admin email and a strong password.
   - Copy the newly created user's **User UID**.
3. Open **SQL Editor** and insert the admin role into `public.profiles`:

```sql
INSERT INTO public.profiles (id, email, role)
VALUES ('YOUR-USER-UUID-HERE', 'your-admin-email@example.com', 'admin');
```

4. You can now sign in at `/admin/login`.

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials from **Project Settings → API**:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Security:** Never expose `SUPABASE_SERVICE_ROLE_KEY` or database passwords in client code or commit `.env.local`.

---

## 4. Local Development

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) for the public site and [http://localhost:3000/admin](http://localhost:3000/admin) for the admin dashboard.

---

## 5. Vercel Deployment Guide (Free Hobby Plan)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository into [vercel.com](https://vercel.com).
3. Add the environment variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your production `https://...vercel.app` or custom domain URL)
4. Click **Deploy**.
5. In Supabase Dashboard → **Authentication → URL Configuration**, add your production Vercel URL to **Site URL** and **Redirect URLs**.
