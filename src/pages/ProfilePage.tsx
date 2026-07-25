import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, Link as LinkType } from '../types';
import { Spinner, Logo } from '../components/ui';
import { navigate } from '../lib/router';
import {
  Github, Twitter, Instagram, Youtube, Music, Eye, MousePointerClick,
  ExternalLink, ArrowLeft, MessageCircle,
} from 'lucide-react';

const socialConfig: Record<string, { icon: typeof Github; url: (v: string) => string; label: string }> = {
  github: { icon: Github, url: (v) => `https://github.com/${v}`, label: 'GitHub' },
  twitter: { icon: Twitter, url: (v) => `https://x.com/${v}`, label: 'Twitter/X' },
  discord: { icon: MessageCircle, url: (v) => `https://discord.com/users/${v}`, label: 'Discord' },
  instagram: { icon: Instagram, url: (v) => `https://instagram.com/${v}`, label: 'Instagram' },
  youtube: { icon: Youtube, url: (v) => `https://youtube.com/@${v}`, label: 'YouTube' },
  spotify: { icon: Music, url: (v) => `https://open.spotify.com/user/${v}`, label: 'Spotify' },
};

export function ProfilePage({ username }: { username: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [links, setLinks] = useState<LinkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      if (!profileData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setProfile(profileData as Profile);

      const { data: linksData } = await supabase
        .from('links')
        .select('*')
        .eq('profile_id', (profileData as Profile).id)
        .eq('is_active', true)
        .order('position', { ascending: true });

      setLinks((linksData as LinkType[]) || []);
      setLoading(false);

      // Increment views
      try {
        await supabase.rpc('increment_profile_views', { p_username: username });
      } catch {
        // views increment is best-effort
      }
    })();
  }, [username]);

  const handleLinkClick = async (link: LinkType) => {
    try {
      await supabase.rpc('increment_link_clicks', { p_link_id: link.id });
    } catch {
      // click increment is best-effort
    }
    window.open(link.url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-6 text-center">
        <div className="mb-6"><Logo size="lg" /></div>
        <h1 className="font-display text-4xl font-bold mb-3">Profile not found</h1>
        <p className="text-zinc-400 mb-8">
          The profile <span className="font-mono text-zinc-300">zex.lol/u/{username}</span> doesn't exist.
        </p>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
      </div>
    );
  }

  if (!profile) return null;

  const accent = profile.accent_color || '#6366f1';
  const activeSocials = Object.entries({
    github: profile.social_github,
    twitter: profile.social_twitter,
    discord: profile.social_discord,
    instagram: profile.social_instagram,
    youtube: profile.social_youtube,
    spotify: profile.social_spotify,
  }).filter(([, v]) => v) as [string, string][];

  const bgStyle: React.CSSProperties = {};
  if (profile.background_url) {
    bgStyle.backgroundImage = `url(${profile.background_url})`;
    bgStyle.backgroundSize = 'cover';
    bgStyle.backgroundPosition = 'center';
    bgStyle.backgroundAttachment = 'fixed';
  } else if (profile.background_color) {
    bgStyle.background = profile.background_color;
  }

  return (
    <div className="min-h-screen relative" style={bgStyle}>
      {/* Overlay */}
      {profile.background_url && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      )}

      <div className="relative z-10 min-h-screen flex flex-col items-center px-6 py-12">
        {/* Logo watermark */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 opacity-50 hover:opacity-100 transition-opacity"
        >
          <Logo size="sm" />
        </button>

        <div className="w-full max-w-md flex flex-col items-center text-center mt-12 animate-fade-in-up">
          {/* Avatar */}
          <div
            className="w-28 h-28 rounded-full flex items-center justify-center text-4xl font-bold mb-4 overflow-hidden ring-4"
            style={{
              background: accent,
              ['--tw-ring-color' as string]: accent + '30',
            }}
          >
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.display_name || profile.username} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white">
                {(profile.display_name || profile.username).charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Name & bio */}
          <h1 className="font-display text-2xl font-bold text-white">
            {profile.display_name || profile.username}
          </h1>
          {profile.bio && (
            <p className="text-zinc-300 text-sm mt-2 max-w-xs leading-relaxed">{profile.bio}</p>
          )}

          {/* Social icons */}
          {activeSocials.length > 0 && (
            <div className="flex gap-3 mt-5">
              {activeSocials.map(([key, value]) => {
                const config = socialConfig[key];
                if (!config) return null;
                const Icon = config.icon;
                return (
                  <a
                    key={key}
                    href={config.url(value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl glass-card flex items-center justify-center hover:scale-110 transition-transform group"
                    style={{ borderColor: accent + '30' }}
                    title={config.label}
                  >
                    <Icon size={18} className="text-zinc-300 group-hover:text-white transition-colors" />
                  </a>
                );
              })}
            </div>
          )}

          {/* Links */}
          <div className="w-full mt-8 space-y-3">
            {links.length === 0 ? (
              <p className="text-zinc-500 text-sm py-8">No links yet.</p>
            ) : (
              links.map((link, i) => (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link)}
                  className="w-full py-4 px-5 rounded-2xl glass-card flex items-center justify-between text-left hover:scale-[1.02] transition-all group animate-fade-in-up"
                  style={{ animationDelay: `${i * 0.05}s`, borderColor: accent + '20' }}
                >
                  <span className="font-medium text-white text-sm">{link.title}</span>
                  <ExternalLink
                    size={16}
                    className="text-zinc-500 group-hover:text-white transition-colors shrink-0 ml-3"
                  />
                </button>
              ))
            )}
          </div>

          {/* Stats footer */}
          <div className="flex items-center gap-6 mt-10 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Eye size={14} /> {profile.views.toLocaleString()} views
            </span>
            <span className="flex items-center gap-1.5">
              <MousePointerClick size={14} />{' '}
              {links.reduce((s, l) => s + l.clicks, 0).toLocaleString()} clicks
            </span>
          </div>

          {/* Footer */}
          <div className="mt-12">
            <button
              onClick={() => navigate('/')}
              className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
            >
              Create your own <span className="font-display font-bold text-zinc-400">zex<span className="gradient-text">.lol</span></span> profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
