import React from 'react';
import { Twitter, Linkedin, Github } from 'lucide-react';

export default function Footer({ onJumpTab, onOpenInfo }) {
  return (
    <footer className="bg-planova-bg border-t border-planova-border pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 pb-10 border-b border-planova-border">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-planova-indigo to-[#8B7CF6] flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" rx="2.2" fill="white" />
                  <rect x="13" y="3" width="8" height="8" rx="4" fill="white" fillOpacity="0.72" />
                  <rect x="3" y="13" width="18" height="8" rx="2.2" fill="white" fillOpacity="0.9" />
                </svg>
              </div>
              <span className="font-display font-extrabold text-base text-planova-navy">PLANOVA</span>
            </div>
            <p className="text-sm font-medium text-planova-navy mb-2">Plan. Coordinate. Execute.</p>
            <p className="text-xs text-planova-muted max-w-xs leading-relaxed mb-4">
              A unified collaborative workspace for organizing events, schedules, tasks, teams, and budgets.
            </p>
            <div className="flex items-center gap-2.5">
              <button type="button" onClick={() => onOpenInfo('social-x')} aria-label="Planova on X" className="w-8 h-8 rounded-lg bg-white border border-planova-border flex items-center justify-center text-planova-muted hover:text-planova-indigo transition-colors">
                <Twitter className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => onOpenInfo('social-linkedin')} aria-label="Planova on LinkedIn" className="w-8 h-8 rounded-lg bg-white border border-planova-border flex items-center justify-center text-planova-muted hover:text-planova-indigo transition-colors">
                <Linkedin className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => onOpenInfo('social-github')} aria-label="Planova on GitHub" className="w-8 h-8 rounded-lg bg-white border border-planova-border flex items-center justify-center text-planova-muted hover:text-planova-indigo transition-colors">
                <Github className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-planova-navy mb-3">Product</h3>
            <ul className="space-y-2 text-sm text-planova-muted">
              <li><a href="#features" className="hover:text-planova-navy transition-colors">Features</a></li>
              <li><a href="#product-preview" onClick={() => onJumpTab('calendar')} className="hover:text-planova-navy transition-colors">Calendar</a></li>
              <li><a href="#features" className="hover:text-planova-navy transition-colors">Collaboration</a></li>
              <li><a href="#ai-planning" className="hover:text-planova-navy transition-colors">Smart Planning</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-planova-navy mb-3">Company</h3>
            <ul className="space-y-2 text-sm text-planova-muted">
              <li><a href="#about" className="hover:text-planova-navy transition-colors">About</a></li>
              <li><button type="button" onClick={() => onOpenInfo('contact')} className="hover:text-planova-navy transition-colors">Contact</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-planova-navy mb-3">Resources</h3>
            <ul className="space-y-2 text-sm text-planova-muted">
              <li><button type="button" onClick={() => onOpenInfo('docs')} className="hover:text-planova-navy transition-colors">Documentation</button></li>
              <li><button type="button" onClick={() => onOpenInfo('help')} className="hover:text-planova-navy transition-colors">Help Center</button></li>
              <li><button type="button" onClick={() => onOpenInfo('faqs')} className="hover:text-planova-navy transition-colors">FAQs</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-planova-navy mb-3">Legal</h3>
            <ul className="space-y-2 text-sm text-planova-muted">
              <li><button type="button" onClick={() => onOpenInfo('privacy')} className="hover:text-planova-navy transition-colors">Privacy Policy</button></li>
              <li><button type="button" onClick={() => onOpenInfo('terms')} className="hover:text-planova-navy transition-colors">Terms of Service</button></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-planova-muted">
          <p>© 2026 PLANOVA. Plan. Coordinate. Execute.</p>
          <p>Collaborative Strategy, Event Planning &amp; Scheduling Platform</p>
        </div>
      </div>
    </footer>
  );
}
