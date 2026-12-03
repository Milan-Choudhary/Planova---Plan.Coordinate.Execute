import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { Moon, Sun, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import ProblemSection from '../components/ProblemSection';
import FeaturesSection from '../components/FeaturesSection';
import HowItWorks from '../components/HowItWorks';
import UseCases from '../components/UseCases';
import AIPlanning from '../components/AIPlanning';
import ProductPreview from '../components/ProductPreview';
import Testimonials from '../components/Testimonials';
import CTASection from '../components/CTASection';
import Footer from '../components/Footer';

const infoCopy = {
  contact: { title: 'Contact Planova', body: 'Questions about collaborative planning, campus events, or team workflows? Reach out via hello@planova.example (placeholder contact).' },
  docs: { title: 'Documentation', body: 'Learn how to structure plans, configure milestones, manage team permissions, and track event budgets in one unified workspace.' },
  help: { title: 'Help Center', body: 'Browse step-by-step guides on importing schedules, resolving calendar conflicts, and collaborating with external guests.' },
  faqs: { title: 'Frequently Asked Questions', body: 'Planova brings events, calendars, tasks, teams, and budgets into one workspace—replacing scattered spreadsheets and chat threads.' },
  privacy: { title: 'Privacy Policy', body: 'Illustrative legal placeholder: Planova respects user privacy and keeps workspace plans, schedules, and budgets scoped to authorized collaborators.' },
  terms: { title: 'Terms of Service', body: 'Illustrative legal placeholder: Standard terms governing workspace access, collaborative content, and acceptable use.' },
  'social-x': { title: 'Planova on X', body: 'Social profile placeholder — link your official X/Twitter handle here before production launch.' },
  'social-linkedin': { title: 'Planova on LinkedIn', body: 'Social profile placeholder — link your official LinkedIn company page here before production launch.' },
  'social-github': { title: 'Planova on GitHub', body: 'Social profile placeholder — link your official GitHub organization here before production launch.' },
};

export default function LandingPage() {
  const { status } = useAuth();
  const navigate = useNavigate();
  const [previewTab, setPreviewTab] = useState('dashboard');
  const [modal, setModal] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('planova-theme') === 'dark' ? 'dark' : 'light');

  const toggleTheme = () => setTheme((current) => {
    const next = current === 'light' ? 'dark' : 'light';
    localStorage.setItem('planova-theme', next);
    document.documentElement.dataset.theme = next;
    return next;
  });

  const openAuth = (mode) => {
    navigate(mode === 'signup' ? '/signup' : '/login');
  };

  const openInfo = (key) => {
    setModal({ type: 'info', ...infoCopy[key] });
  };

  if (status === 'authenticated') return <Navigate to="/dashboard" replace />;

  return (
    <div className="landing-page min-h-screen bg-planova-bg text-planova-navy" data-theme={theme}>
      <Navbar onOpenAuth={openAuth} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero onOpenAuth={openAuth} />
        <ProblemSection />
        <FeaturesSection />
        <HowItWorks />
        <UseCases />
        <AIPlanning />
        <ProductPreview activeTab={previewTab} onTabChange={setPreviewTab} />
        <Testimonials />
        <CTASection onOpenAuth={openAuth} />
      </main>
      <Footer onJumpTab={setPreviewTab} onOpenInfo={openInfo} />

      {modal && (
        <div
          className="fixed inset-0 z-50 bg-planova-navy/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <div className="landing-modal bg-white rounded-2xl border border-planova-border shadow-dashboard max-w-md w-full p-6 relative">
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-planova-muted hover:text-planova-navy hover:bg-planova-bg"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-planova-indigo bg-planova-lavender px-2.5 py-0.5 rounded-full mb-2">
                Planova Info
              </span>
              <h3 className="font-display text-lg font-bold text-planova-navy mb-2">{modal.title}</h3>
              <p className="text-sm text-planova-muted leading-relaxed mb-5">{modal.body}</p>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="px-4 py-2 rounded-xl bg-planova-bg border border-planova-border text-sm font-semibold text-planova-navy hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
