import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function Hero({ onOpenAuth }) {
  return (
    <section id="top" className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28 grid-bg">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-gradient-to-tr from-planova-lavender via-[#E4E0FF]/60 to-transparent blur-3xl opacity-80" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-planova-lavender border border-planova-indigo/20 text-planova-indigo text-xs font-semibold tracking-wider uppercase mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-planova-indigo" />
            THE SMARTER WAY TO PLAN
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-planova-navy leading-[1.1] mb-6">
            Every great idea deserves a great plan.
          </h1>

          <p className="text-base sm:text-lg text-planova-muted leading-relaxed max-w-2xl mx-auto mb-8">
            From events and meetings to celebrations and team projects, Planova brings your plans, people and schedules together in one beautifully organized workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-planova-indigo hover:bg-planova-indigoDark text-white font-semibold text-sm shadow-sm hover:shadow-md transition-all"
            >
              Start Planning — It's Free
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-gray-50 text-planova-navy font-semibold text-sm border border-planova-border shadow-sm transition-all"
            >
              Explore Features
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
