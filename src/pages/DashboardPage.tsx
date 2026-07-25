import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Link as LinkType } from '../types';
import { Button, Input, TextArea, Spinner, Logo, Toast } from '../components/ui';
import { navigate } from '../lib/router';
import {
  Plus, Trash2, ExternalLink, Eye, MousePointerClick,
  Link as LinkIcon, Settings, BarChart3, ArrowUp, ArrowDown,
  Copy, Check, Palette, User, LogOut, Save,
} from 'lucide-react';

type Tab = 'links' | 'design' | 'analytics' | 'settings';

export function DashboardPage() {
  const { user, profile, loading, signOut, refreshProfile } = useAuth();
  const [links, setLinks] = useState<LinkType[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('links');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [copied, setCopied] = useState(false);

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [username, setUsername] = useState('');
  const [accentColor, setAccentColor] = useState('#6366f1');
  const [backgroundColor, setBackgroundColor] = useState('');
  const [backgroundUrl, setBackgroundUrl] = useState('');
  const [socials, setSocials] = useState({
    github: '', twitter: '', discord: '', instagram: '',
    youtube: '', tiktok: '', spotify: '', twitch: '',
  });

  // New link form
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadLinks = useCallback(async () => {
    if (!user) return;
    setLinksLoading(true);
    const { data } = await supabase
      .from('links')
      .select('*')
      .eq('profile_id', user.id)
      .order('position', { ascending: true });
    setLinks(data as LinkType[] || []);
    setLinksLoading(false);
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setBio(profile.bio || '');
      setAvatarUrl(profile.avatar_url || '');
      setUsername(profile.username || '');
      setAccentColor(profile.accent_color || '#6366f1');
      setBackgroundColor(profile.background_color || '');
      setBackgroundUrl(profile.background_url || '');
      setSocials({
        github: profile.social_github || '',
        twitter: profile.social_twitter || '',
        discord: profile.social_discord || '',
        instagram: profile.social_instagram || '',
        youtube: profile.social_youtube || '',
        tiktok: profile.social_tiktok || '',
        spotify: profile.social_spotify || '',
        twitch: profile.social_twitch || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const saveProfile = async () => {
    if (!user || !profile) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        bio,
        avatar_url: avatarUrl,
        username,
        accent_color: accentColor,
        background_color: backgroundColor || null,
        background_url: backgroundUrl || null,
        social_github: socials.github || null,
        social_twitter: socials.twitter || null,
        social_discord: socials.discord || null,
        social_instagram: socials.instagram || null,
        social_youtube: socials.youtube || null,
        social_tiktok: socials.tiktok || null,
        social_spotify: socials.spotify || null,
        social_twitch: socials.twitch || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    setSaving(false);
    if (error) {
      showToast('Failed to save profile', 'error');
    } else {
      await refreshProfile();
      showToast('Profile saved');
    }
  };

  const addLink = async () => {
    if (!user || !newLinkTitle || !newLinkUrl) return;
    let url = newLinkUrl;
    if (!url.startsWith('http')) url = 'https://' + url;
    const { data, error } = await supabase
      .from('links')
      .insert({
        profile_id: user.id,
        title: newLinkTitle,
        url,
        position: links.length,
      })
      .select('*')
      .single();

    if (error) {
      showToast('Failed to add link', 'error');
      return;
    }
    setLinks([...links, data as LinkType]);
    setNewLinkTitle('');
    setNewLinkUrl('');
    showToast('Link added');
  };

  const deleteLink = async (id: string) => {
    const { error } = await supabase.from('links').delete().eq('id', id);
    if (error) {
      showToast('Failed to delete link', 'error');
      return;
    }
    setLinks(links.filter((l) => l.id !== id));
    showToast('Link removed');
  };

  const updateLink = async (id: string, updates: Partial<LinkType>) => {
    const { error } = await supabase.from('links').update(updates).eq('id', id);
    if (error) {
      showToast('Failed to update link', 'error');
      return;
    }
    setLinks(links.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };

  const moveLink = async (index: number, dir: 'up' | 'down') => {
    if (dir === 'up' && index === 0) return;
    if (dir === 'down' && index === links.length - 1) return;
    const swapIndex = dir === 'up' ? index - 1 : index + 1;
    const updated = [...links];
    [updated[index], updated[swapIndex]] = [updated[swapIndex], updated[index]];
    updated.forEach((l, i) => (l.position = i));
    setLinks(updated);
    // Persist positions
    await Promise.all(
      updated.map((l) =>
        supabase.from('links').update({ position: l.position }).eq('id', l.id)
      )
    );
  };

  const toggleLinkActive = async (link: LinkType) => {
    await updateLink(link.id, { is_active: !link.is_active });
  };

  const copyProfileUrl = () => {
    if (!profile) return;
    const url = `${window.location.origin}/u/${profile.username}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user || !profile) return null;

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);
  const profileUrl = `/u/${profile.username}`;

  const accentColors = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b',
    '#10b981', '#06b6d4', '#3b82f6', '#a855f7', '#14b8a6',
  ];

  const tabs: { id: Tab; label: string; icon: typeof LinkIcon }[] = [
    { id: 'links', label: 'Links', icon: LinkIcon },
    { id: 'design', label: 'Design', icon: Palette },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Top bar */}
      <header className="glass border-b border-zinc-800/50 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Logo size="sm" />
            <div className="hidden md:flex items-center gap-2 text-sm text-zinc-500">
              <span>/ dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => navigate(profileUrl)}>
              <ExternalLink size={14} className="mr-1.5" /> View Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut size={14} className="mr-1.5" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Profile URL card */}
        <div className="glass-card rounded-2xl p-5 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center">
              <User size={20} className="text-indigo-400" />
            </div>
            <div>
              <div className="text-sm text-zinc-500">Your profile URL</div>
              <div className="font-mono text-sm text-white">zex.lol/u/{profile.username}</div>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={copyProfileUrl}>
            {copied ? <Check size={14} className="mr-1.5" /> : <Copy size={14} className="mr-1.5" />}
            {copied ? 'Copied!' : 'Copy URL'}
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Profile Views', value: profile.views, icon: Eye, color: 'text-indigo-400' },
            { label: 'Total Clicks', value: totalClicks, icon: MousePointerClick, color: 'text-pink-400' },
            { label: 'Active Links', value: links.filter((l) => l.is_active).length, icon: LinkIcon, color: 'text-emerald-400' },
            { label: 'Total Links', value: links.length, icon: Plus, color: 'text-amber-400' },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-zinc-500 uppercase tracking-wider">{s.label}</span>
                <s.icon size={16} className={s.color} />
              </div>
              <div className="font-display text-2xl font-bold">{s.value.toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-zinc-800/50 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'links' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Link manager */}
            <div>
              <h2 className="font-display text-xl font-semibold mb-4">Your Links</h2>

              {/* Add new link */}
              <div className="glass-card rounded-2xl p-5 mb-4">
                <h3 className="text-sm font-medium text-zinc-300 mb-3">Add new link</h3>
                <div className="space-y-3">
                  <Input value={newLinkTitle} onChange={setNewLinkTitle} placeholder="Link title (e.g. My Website)" />
                  <Input value={newLinkUrl} onChange={setNewLinkUrl} placeholder="https://..." />
                  <Button size="sm" onClick={addLink} disabled={!newLinkTitle || !newLinkUrl}>
                    <Plus size={14} className="mr-1.5" /> Add Link
                  </Button>
                </div>
              </div>

              {/* Links list */}
              {linksLoading ? (
                <div className="flex justify-center py-8"><Spinner size="md" /></div>
              ) : links.length === 0 ? (
                <div className="glass-card rounded-2xl p-8 text-center text-zinc-500">
                  <LinkIcon size={32} className="mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No links yet. Add your first one above!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {links.map((link, i) => (
                    <div
                      key={link.id}
                      className={`glass-card rounded-xl p-4 flex items-center gap-3 ${!link.is_active ? 'opacity-50' : ''}`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <button
                          onClick={() => moveLink(i, 'up')}
                          disabled={i === 0}
                          className="text-zinc-600 hover:text-white disabled:opacity-30 transition-colors"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          onClick={() => moveLink(i, 'down')}
                          disabled={i === links.length - 1}
                          className="text-zinc-600 hover:text-white disabled:opacity-30 transition-colors"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">{link.title}</span>
                          <span className="text-xs text-zinc-600 shrink-0">{link.clicks} clicks</span>
                        </div>
                        <div className="text-xs text-zinc-500 truncate">{link.url}</div>
                      </div>

                      <button
                        onClick={() => toggleLinkActive(link)}
                        className={`w-9 h-5 rounded-full transition-colors relative shrink-0 ${
                          link.is_active ? 'bg-indigo-600' : 'bg-zinc-700'
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            link.is_active ? 'translate-x-4' : 'translate-x-0.5'
                          }`}
                        />
                      </button>

                      <button
                        onClick={() => deleteLink(link.id)}
                        className="text-zinc-600 hover:text-red-400 transition-colors shrink-0"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live preview */}
            <div>
              <h2 className="font-display text-xl font-semibold mb-4">Live Preview</h2>
              <div className="glass rounded-2xl p-8 sticky top-24">
                <div className="flex flex-col items-center text-center">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold mb-3 overflow-hidden"
                    style={{ background: accentColor }}
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      (displayName || username).charAt(0).toUpperCase()
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold">{displayName || username}</h3>
                  {bio && <p className="text-zinc-400 text-sm mt-1 max-w-xs">{bio}</p>}

                  <div className="flex gap-2 mt-3">
                    {Object.entries(socials).filter(([, v]) => v).map(([k]) => (
                      <div key={k} className="w-7 h-7 rounded-lg glass-card" style={{ borderColor: accentColor + '40' }} />
                    ))}
                  </div>

                  <div className="w-full mt-6 space-y-2.5">
                    {links.filter((l) => l.is_active).map((link) => (
                      <div
                        key={link.id}
                        className="w-full py-3 rounded-xl glass-card text-center text-sm font-medium hover:scale-[1.02] transition-transform"
                        style={{ borderColor: accentColor + '30' }}
                      >
                        {link.title}
                      </div>
                    ))}
                    {links.length === 0 && (
                      <p className="text-zinc-600 text-sm py-4">Your links will appear here</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'design' && (
          <div className="max-w-2xl space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold mb-4">Profile Appearance</h2>

              <div className="space-y-5">
                <Input label="Display Name" value={displayName} onChange={setDisplayName} placeholder="Your name" maxLength={50} />
                <TextArea label="Bio" value={bio} onChange={setBio} placeholder="Tell the world about yourself" maxLength={200} rows={3} />
                <Input label="Avatar URL" value={avatarUrl} onChange={setAvatarUrl} placeholder="https://..." />

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Accent Color</label>
                  <div className="flex flex-wrap gap-3">
                    {accentColors.map((c) => (
                      <button
                        key={c}
                        onClick={() => setAccentColor(c)}
                        className={`w-10 h-10 rounded-xl transition-all ${
                          accentColor === c ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110' : 'hover:scale-105'
                        }`}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>

                <Input label="Background Image URL (optional)" value={backgroundUrl} onChange={setBackgroundUrl} placeholder="https://..." />
                <Input label="Background Color (optional)" value={backgroundColor} onChange={setBackgroundColor} placeholder="#09090b" />
              </div>

              <div className="mt-6">
                <Button onClick={saveProfile} disabled={saving}>
                  {saving ? <Spinner size="sm" /> : <Save size={14} className="mr-1.5" />}
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center">
                    <Eye size={20} className="text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold">Profile Views</h3>
                    <p className="text-xs text-zinc-500">Total visits to your profile</p>
                  </div>
                </div>
                <div className="font-display text-4xl font-bold">{profile.views.toLocaleString()}</div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-pink-600/20 flex items-center justify-center">
                    <MousePointerClick size={20} className="text-pink-400" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold">Total Clicks</h3>
                    <p className="text-xs text-zinc-500">Across all links</p>
                  </div>
                </div>
                <div className="font-display text-4xl font-bold">{totalClicks.toLocaleString()}</div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold mb-4">Link Performance</h3>
              {links.length === 0 ? (
                <p className="text-zinc-500 text-sm py-4">No links to analyze yet.</p>
              ) : (
                <div className="space-y-3">
                  {links.map((link) => {
                    const maxClicks = Math.max(...links.map((l) => l.clicks), 1);
                    const pct = (link.clicks / maxClicks) * 100;
                    return (
                      <div key={link.id} className="flex items-center gap-4">
                        <div className="w-32 truncate text-sm text-zinc-300 shrink-0">{link.title}</div>
                        <div className="flex-1 h-6 bg-zinc-800/50 rounded-lg overflow-hidden">
                          <div
                            className="h-full rounded-lg transition-all"
                            style={{ width: `${pct}%`, background: accentColor }}
                          />
                        </div>
                        <div className="w-16 text-right text-sm text-zinc-400 shrink-0">{link.clicks}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold mb-4">Profile Settings</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1.5">Username (URL slug)</label>
                  <div className="flex items-center">
                    <span className="px-3 py-3 rounded-l-xl bg-zinc-900/80 border border-r-0 border-zinc-700/60 text-zinc-500 text-sm">
                      zex.lol/u/
                    </span>
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      className="flex-1 px-3 py-3 rounded-r-xl bg-zinc-900/80 border border-zinc-700/60 text-white focus:outline-none focus:border-indigo-500/60 transition-all font-mono text-sm"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <Button onClick={saveProfile} disabled={saving}>
                  {saving ? <Spinner size="sm" /> : <Save size={14} className="mr-1.5" />}
                  Save Settings
                </Button>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold mb-4">Social Connections</h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: 'github', label: 'GitHub' },
                  { key: 'twitter', label: 'Twitter/X' },
                  { key: 'discord', label: 'Discord' },
                  { key: 'instagram', label: 'Instagram' },
                  { key: 'youtube', label: 'YouTube' },
                  { key: 'tiktok', label: 'TikTok' },
                  { key: 'spotify', label: 'Spotify' },
                  { key: 'twitch', label: 'Twitch' },
                ].map((s) => (
                  <Input
                    key={s.key}
                    label={s.label}
                    value={socials[s.key as keyof typeof socials]}
                    onChange={(v) => setSocials({ ...socials, [s.key]: v })}
                    placeholder={`@username`}
                  />
                ))}
              </div>
              <div className="mt-6">
                <Button onClick={saveProfile} disabled={saving}>
                  {saving ? <Spinner size="sm" /> : <Save size={14} className="mr-1.5" />}
                  Save Socials
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
