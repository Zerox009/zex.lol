/*
# Create biolink schema for zex.lol

1. New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `username` (text, unique, not null) - the URL slug for the public profile
  - `display_name` (text) - name shown on profile
  - `bio` (text) - short bio
  - `avatar_url` (text) - profile picture URL
  - `background_url` (text) - background image URL
  - `theme` (text, default 'dark') - theme selection
  - `accent_color` (text, default '#6366f1') - accent color
  - `background_color` (text) - custom background color
  - `social_github` (text) - GitHub username
  - `social_twitter` (text) - Twitter/X username
  - `social_discord` (text) - Discord username
  - `social_instagram` (text) - Instagram username
  - `social_youtube` (text) - YouTube handle
  - `social_tiktok` (text) - TikTok username
  - `social_spotify` (text) - Spotify username
  - `social_twitch` (text) - Twitch username
  - `views` (integer, default 0) - profile view counter
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

- `links`
  - `id` (uuid, primary key)
  - `profile_id` (uuid, references profiles, ON DELETE CASCADE)
  - `title` (text, not null) - link display text
  - `url` (text, not null) - link URL
  - `icon` (text) - icon name from lucide
  - `position` (integer, default 0) - sort order
  - `clicks` (integer, default 0) - click counter
  - `is_active` (boolean, default true) - visibility toggle
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

2. Security
- Enable RLS on both tables.
- Profiles: authenticated owners can CRUD their own profile; public (anon) can SELECT any profile (public biolink pages).
- Links: authenticated owners can CRUD links on their own profile; public (anon) can SELECT links for any profile.
- Public SELECT uses `TO anon, authenticated` so the anon-key client can load public biolink pages.
- Owner-scoped writes use `auth.uid() = id` (profiles) / `auth.uid() = profile_id` (links).
- `profile_id` defaults to `auth.uid()` so inserts without explicit owner succeed.
- An increment function for view counts and click counts is added via a SECURITY DEFINER function so anon can increment without full update access.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  display_name text,
  bio text,
  avatar_url text,
  background_url text,
  theme text NOT NULL DEFAULT 'dark',
  accent_color text NOT NULL DEFAULT '#6366f1',
  background_color text,
  social_github text,
  social_twitter text,
  social_discord text,
  social_instagram text,
  social_youtube text,
  social_tiktok text,
  social_spotify text,
  social_twitch text,
  views integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Public can view any profile (biolink pages are public)
DROP POLICY IF EXISTS "public_select_profiles" ON profiles;
CREATE POLICY "public_select_profiles"
ON profiles FOR SELECT
TO anon, authenticated USING (true);

-- Owner can insert their own profile
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile"
ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

-- Owner can update their own profile
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile"
ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Owner can delete their own profile
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile"
ON profiles FOR DELETE
TO authenticated USING (auth.uid() = id);

CREATE TABLE IF NOT EXISTS links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  url text NOT NULL,
  icon text,
  position integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE links ENABLE ROW LEVEL SECURITY;

-- Public can view links for any profile
DROP POLICY IF EXISTS "public_select_links" ON links;
CREATE POLICY "public_select_links"
ON links FOR SELECT
TO anon, authenticated USING (true);

-- Owner can insert links on their own profile
DROP POLICY IF EXISTS "insert_own_links" ON links;
CREATE POLICY "insert_own_links"
ON links FOR INSERT
TO authenticated WITH CHECK (auth.uid() = profile_id);

-- Owner can update links on their own profile
DROP POLICY IF EXISTS "update_own_links" ON links;
CREATE POLICY "update_own_links"
ON links FOR UPDATE
TO authenticated USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

-- Owner can delete links on their own profile
DROP POLICY IF EXISTS "delete_own_links" ON links;
CREATE POLICY "delete_own_links"
ON links FOR DELETE
TO authenticated USING (auth.uid() = profile_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles (username);
CREATE INDEX IF NOT EXISTS idx_links_profile_id ON links (profile_id);
CREATE INDEX IF NOT EXISTS idx_links_position ON links (position);

-- Function to increment profile views (callable by anon)
CREATE OR REPLACE FUNCTION increment_profile_views(p_username text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE profiles SET views = views + 1 WHERE username = p_username;
$$;

-- Function to increment link clicks (callable by anon)
CREATE OR REPLACE FUNCTION increment_link_clicks(p_link_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE links SET clicks = clicks + 1 WHERE id = p_link_id;
$$;

-- Function to handle new user signup - create profile automatically
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    lower(split_part(NEW.email, '@', 1)) || '_' || substr(NEW.id::text, 1, 8),
    split_part(NEW.email, '@', 1)
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
