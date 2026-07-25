export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  background_url: string | null;
  theme: string;
  accent_color: string;
  background_color: string | null;
  social_github: string | null;
  social_twitter: string | null;
  social_discord: string | null;
  social_instagram: string | null;
  social_youtube: string | null;
  social_tiktok: string | null;
  social_spotify: string | null;
  social_twitch: string | null;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Link {
  id: string;
  profile_id: string;
  title: string;
  url: string;
  icon: string | null;
  position: number;
  clicks: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LinkInput {
  title: string;
  url: string;
  icon?: string | null;
}
