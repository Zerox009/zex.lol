import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Button, Logo } from '../components/ui';
import { navigate } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import {
  Link2, BarChart3, Palette, Zap, Globe, Shield, ArrowRight, Sparkles,
  Github, Twitter, Instagram, Youtube, Music, Eye, MousePointerClick,
  Check, Star,
} from 'lucide-react';

export function HomePage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center grid-bg">
        {/* Background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-pink-600/15 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-600/10 rounded-full blur-[150px]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-zinc-300 mb-8 ${mounted ? 'animate-fade-in' : 'opacity-0'}`}>
            <Sparkles size={14} className="text-indigo-400" />
            <span>One link. Endless possibilities.</span>
          </div>

          <h1 className={`font-display text-6xl md:text-8xl font-bold tracking-tight mb-6 leading-[1.05] ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
            Your entire digital life,
            <br />
            <span className="gradient-text">in one link.</span>
          </h1>

          <p className={`text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
            zex.lol is the biolink platform for creators, developers, and communities.
            Build a stunning profile, connect all your platforms, and track every click.
          </p>

          <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
            <Button size="lg" onClick={() => navigate(user ? '/dashboard' : '/signup')} className="group">
              {user ? 'Go to Dashboard' : 'Claim your link'}
              <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/u/zex')}>
              View example
            </Button>
          </div>

          <div className={`mt-16 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
            <p className="text-xs text-zinc-600 uppercase tracking-widest mb-4">Trusted by creators on</p>
            <div className="flex items-center justify-center gap-8 flex-wrap">
              {['GitHub', 'Twitter', 'Discord', 'YouTube', 'Spotify', 'Twitch'].map((p) => (
                <span key={p} className="text-zinc-500 font-medium text-sm hover:text-zinc-300 transition-colors cursor-default">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="relative py-16 border-y border-zinc-800/50">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '12K+', label: 'Profiles created' },
            { value: '2.4M', label: 'Link clicks tracked' },
            { value: '180+', label: 'Countries reached' },
            { value: '99.9%', label: 'Uptime guaranteed' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="font-display text-3xl md:text-4xl font-bold gradient-text">{s.value}</div>
              <div className="text-sm text-zinc-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Built for <span className="gradient-text">creators</span>
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">
              Everything you need to manage your online presence in one place.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Link2, title: 'Unlimited Links', desc: 'Add as many links as you want. Drag, drop, and reorder them with ease.' },
              { icon: BarChart3, title: 'Analytics', desc: 'Track profile views and link clicks in real-time. Know your audience.' },
              { icon: Palette, title: 'Custom Themes', desc: 'Personalize your page with custom colors, backgrounds, and accent styles.' },
              { icon: Globe, title: 'Social Integration', desc: 'Connect GitHub, Twitter, Discord, YouTube, Spotify, Twitch, and more.' },
              { icon: Zap, title: 'Lightning Fast', desc: 'Profiles load in milliseconds. Optimized for the best user experience.' },
              { icon: Shield, title: 'Secure by Design', desc: 'Row-level security on every profile. Your data is yours alone.' },
            ].map((f, i) => (
              <div
                key={i}
                className="glass-card rounded-2xl p-6 group cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 flex items-center justify-center mb-4 group-hover:bg-indigo-600/30 transition-colors">
                  <f.icon size={24} className="text-indigo-400" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase */}
      <section id="showcase" className="relative py-24 px-6 border-t border-zinc-800/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              See it in <span className="gradient-text">action</span>
            </h2>
            <p className="text-zinc-400">A live example of what your profile could look like.</p>
          </div>

          {/* Mock profile preview */}
          <div className="glass rounded-3xl p-8 md:p-12 max-w-md mx-auto glow">
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold mb-4 animate-float">
                Z
              </div>
              <h3 className="font-display text-2xl font-bold">zex</h3>
              <p className="text-zinc-400 text-sm mt-1">building the future, one link at a time</p>

              <div className="flex gap-3 mt-4">
                {[Github, Twitter, Instagram, Youtube, Music].map((Icon, i) => (
                  <div key={i} className="w-9 h-9 rounded-lg glass-card flex items-center justify-center">
                    <Icon size={16} className="text-zinc-400" />
                  </div>
                ))}
              </div>

              <div className="w-full mt-8 space-y-3">
                {['My Website', 'Latest Project', 'Discord Server', 'Spotify Playlist'].map((label, i) => (
                  <div
                    key={i}
                    className="w-full py-3.5 rounded-xl glass-card text-center text-sm font-medium text-zinc-200"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    {label}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4 mt-6 text-xs text-zinc-500">
                <span className="flex items-center gap-1"><Eye size={12} /> 12.4K views</span>
                <span className="flex items-center gap-1"><MousePointerClick size={12} /> 3.2K clicks</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <Button variant="secondary" onClick={() => navigate('/u/zex')}>
              View live example <ArrowRight size={16} className="ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing / CTA */}
      <section className="relative py-24 px-6 border-t border-zinc-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} className="text-yellow-500 fill-yellow-500" />
            ))}
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Free <span className="gradient-text">forever</span>
          </h2>
          <p className="text-zinc-400 mb-8 max-w-xl mx-auto">
            Every feature, unlimited links, full analytics. No paywalls, no premium tiers.
            Just create your account and go.
          </p>

          <div className="glass rounded-2xl p-8 max-w-md mx-auto mb-8">
            <div className="text-5xl font-display font-bold mb-1">$0</div>
            <div className="text-zinc-500 text-sm mb-6">/ forever</div>
            <div className="space-y-3 text-left">
              {[
                'Unlimited links & social connections',
                'Custom themes & accent colors',
                'Real-time analytics dashboard',
                'Your own zex.lol/u/username URL',
                'No ads on your profile',
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                  <Check size={16} className="text-emerald-500 shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          </div>

          <Button size="lg" onClick={() => navigate(user ? '/dashboard' : '/signup')} className="group">
            {user ? 'Go to Dashboard' : 'Create your profile'} <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <span className="text-xs text-zinc-600">© 2026 zex.lol</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <button onClick={() => navigate('/')} className="hover:text-white transition-colors">Home</button>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <button onClick={() => navigate('/signup')} className="hover:text-white transition-colors">Sign Up</button>
            <button onClick={() => navigate('/login')} className="hover:text-white transition-colors">Sign In</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
