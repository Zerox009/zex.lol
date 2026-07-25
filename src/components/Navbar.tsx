import { useState, useEffect } from 'react';
import { Logo, Button } from './ui';
import { navigate } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const { user, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'glass py-3' : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Logo />

        <div className="hidden md:flex items-center gap-8">
          <button onClick={() => navigate('/')} className="text-sm text-zinc-400 hover:text-white transition-colors">
            Home
          </button>
          <a href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors">
            Features
          </a>
          <a href="#showcase" className="text-sm text-zinc-400 hover:text-white transition-colors">
            Showcase
          </a>
          {user ? (
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                Sign In
              </Button>
              <Button size="sm" onClick={() => navigate('/signup')}>
                Get Started
              </Button>
            </div>
          )}
        </div>

        <button className="md:hidden text-zinc-400" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden glass mt-3 mx-4 rounded-2xl p-5 flex flex-col gap-3 animate-fade-in">
          <button onClick={() => { navigate('/'); setMobileOpen(false); }} className="text-left text-zinc-300 hover:text-white py-2">
            Home
          </button>
          <a href="#features" onClick={() => setMobileOpen(false)} className="text-zinc-300 hover:text-white py-2">
            Features
          </a>
          <a href="#showcase" onClick={() => setMobileOpen(false)} className="text-zinc-300 hover:text-white py-2">
            Showcase
          </a>
          {user ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => { navigate('/dashboard'); setMobileOpen(false); }}>
                Dashboard
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { signOut(); setMobileOpen(false); }}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" onClick={() => { navigate('/login'); setMobileOpen(false); }}>
                Sign In
              </Button>
              <Button size="sm" onClick={() => { navigate('/signup'); setMobileOpen(false); }}>
                Get Started
              </Button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
