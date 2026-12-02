import React from 'react';

export default function CTASection({ onOpenAuth }) {
  return (
    <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-5xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-to-br from-planova-indigo via-[#5B4CE0] to-[#7C3AED] px-6 py-14 sm:px-14 sm:py-16 text-center text-white shadow-dashboard">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />

        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Your next great plan starts here.
          </h2>
          <p className="text-base sm:text-lg text-white/85 mb-8">
            Bring your ideas, schedules and people together. Start planning with Planova.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white text-planova-indigo font-semibold text-sm hover:bg-planova-lavenderSoft shadow-sm transition-all"
            >
              Get Started
            </button>
            <a
              href="#product-preview"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/25 transition-all"
            >
              Explore Platform
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
