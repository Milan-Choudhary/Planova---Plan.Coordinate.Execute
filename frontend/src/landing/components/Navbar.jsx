import React, { useState, useEffect } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

export default function Navbar({ onOpenAuth, theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 border-b ${
        scrolled
          ? 'bg-planova-bg/85 backdrop-blur-md border-planova-border shadow-sm'
          : 'bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#top" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-planova-indigo to-[#8B7CF6] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="8" height="8" rx="2.2" fill="white" />
                <rect x="13" y="3" width="8" height="8" rx="4" fill="white" fillOpacity="0.72" />
                <rect x="3" y="13" width="18" height="8" rx="2.2" fill="white" fillOpacity="0.9" />
              </svg>
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight text-planova-navy">
              PLANOVA
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-planova-muted" aria-label="Main navigation">
            <a href="#features" className="hover:text-planova-navy transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-planova-navy transition-colors">How It Works</a>
            <a href="#use-cases" className="hover:text-planova-navy transition-colors">Use Cases</a>
            <a href="#about" className="hover:text-planova-navy transition-colors">About</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button type="button" onClick={onToggleTheme} className="landing-theme-toggle" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-3.5 py-2 text-sm font-medium text-planova-muted hover:text-planova-navy transition-colors rounded-lg"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="px-4 py-2 text-sm font-semibold text-white bg-planova-indigo hover:bg-planova-indigoDark rounded-xl shadow-sm hover:shadow transition-all"
            >
              Get Started
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
          <button type="button" onClick={onToggleTheme} className="landing-theme-icon" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-planova-navy hover:bg-white border border-transparent hover:border-planova-border"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-planova-border px-4 pt-2 pb-5 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-1">
            {['Features', 'How It Works', 'Use Cases', 'About'].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-planova-navy hover:bg-planova-lavenderSoft"
              >
                {label}
              </a>
            ))}
          </div>
          <div className="pt-2 border-t border-planova-border flex flex-col gap-2">
            <button
              type="button"
              onClick={() => { setMobileOpen(false); onOpenAuth('login'); }}
              className="w-full py-2.5 text-sm font-medium text-planova-navy border border-planova-border rounded-xl hover:bg-planova-bg"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => { setMobileOpen(false); onOpenAuth('signup'); }}
              className="w-full py-2.5 text-sm font-semibold text-white bg-planova-indigo hover:bg-planova-indigoDark rounded-xl"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
